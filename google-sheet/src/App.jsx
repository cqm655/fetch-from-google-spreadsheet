import { useEffect, useState } from "react";

const SPREADSHEET_ID = "1AN7cQZHWlfGCZhvCpnfDo6yDANaVHAJ8S7HbqmefJpg";
const API_KEY = "AIzaSyCqz2k4QzvriUU7NyJlQDLufPQ21CEVvIk";

const noImage =
    "https://static.vecteezy.com/system/resources/thumbnails/022/059/000/small_2x/no-image-available-icon-vector.jpg";

const normalizeImageUrl = (value) => {
    if (!value) return noImage;
    const match = value.match(/"(https?:\/\/[^"]+)"/);
    return match ? match[1] : value;
};

function App() {
    const [sheetsData, setSheetsData] = useState([]);

    useEffect(() => {
        const fetchAllSheetsData = async () => {
            const metadataResponse = await fetch(
                `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}?key=${API_KEY}`
            );
            const metadataResult = await metadataResponse.json();
            if (!metadataResult.sheets) return;

            const sheetNames = metadataResult.sheets.map(
                (sheet) => sheet.properties.title
            );

            const sheetDataPromises = sheetNames.map((sheetName) =>
                fetch(
                    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(
                        sheetName
                    )}?key=${API_KEY}`
                )
                    .then((res) => res.json())
                    .then((data) => ({
                        sheetName,
                        headers: data.values?.[0] || [],
                        rows: data.values?.slice(1) || [],
                    }))
            );

            setSheetsData(await Promise.all(sheetDataPromises));
        };

        fetchAllSheetsData();
    }, []);

    return (
        <div className="p-2 md:p-12 bg-purple-50 min-h-screen">
            <h1 className="text-4xl md:text-5xl text-center mb-12 font-extrabold ">
                Titlul
            </h1>

            {sheetsData.map((sheet, sheetIndex) => (
                <div key={sheetIndex} className="space-y-12">
                    {sheet.rows.map((row, rowIndex) => (
                        <div
                            key={rowIndex}
                            className={`flex flex-col md:flex-row ${
                                rowIndex % 2 !== 0 ? "md:flex-row-reverse" : ""
                            } items-center justify-center gap-8`}
                        >
                            {/* IMAGE */}
                            <div className="w-full md:w-96 flex-shrink-0 shadow-lg rounded-xl overflow-hidden">
                                <img
                                    src={normalizeImageUrl(row[0] || noImage)}
                                    alt=""
                                    className="w-full h-64 md:h-72 object-cover"
                                    onError={(e) => (e.currentTarget.src = noImage)}
                                />
                            </div>

                            {/* TEXT */}
                            <div className="flex-1 max-w-md p-6 bg-white rounded-xl shadow-lg space-y-4">
                                {sheet.headers.map((header, colIndex) => {
                                    if (colIndex === 0) return null; // prima col = imagine
                                    const lines = row[1]?.split("\n") || [];
                                    console.log(lines)
                                    return (
                                        <div className="flex-1 max-w-md p-6  rounded-xl  space-y-2">
                                            {(row[1] || "")
                                                .split(/\r?\n/)   // IMPORTANT: suportă \n și \r\n
                                                .filter(line => line.trim() !== "")
                                                .map((line, i) => (
                                                    <p key={i} className="text-gray-700">
                                                        {line}
                                                    </p>
                                                ))}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

export default App;
