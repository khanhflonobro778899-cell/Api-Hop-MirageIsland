const express = require('express');
const app = express();
const PORT = process.env.PORT || 3009; 

app.use(express.json());

let totalExecute = 0;
let mirageServers = new Map(); 

function getSeaName(placeId) {
    const id = String(placeId);
    if (id === "7449423635") return "Mirage Island Sea 3";
    return `Mirage Island (Place: ${id})`;
}

app.post('/update-mirage', (req, res) => {
    const { jobid, players, placeId } = req.body;
    if (!jobid) return res.status(400).send("Thiếu JobId");

    if (String(placeId) !== "7449423635") return res.status(403).send("Chỉ nhận dữ liệu từ Sea 3");

    totalExecute++; 
    mirageServers.set(jobid, {
        "placeId": Number(placeId) || 0,
        "jobId": jobid,
        "players": Number(players) || 1,
        "name": getSeaName(placeId),
        "updatedAt": Date.now()
    });

    console.log(`✅ [Web] Đã lưu Server Mirage Island! JobId: ${jobid}`);
    res.status(200).send("Cập nhật thành công Server!");
});

app.get('/api', (req, res) => res.json(Array.from(mirageServers.values())));

setInterval(() => {
    const now = Date.now();
    for (let [jobid, data] of mirageServers.entries()) {
        if (now - data.updatedAt > 15 * 60 * 1000) mirageServers.delete(jobid);
    }
}, 60000); 

app.get('/', (req, res) => {
    const dataArray = Array.from(mirageServers.values());
    const finalData = {
        "Total Execute": totalExecute, "by": "tranduykhanh", "sea_filter": "Only Sea 3",
        "total_mirage_servers": dataArray.length, "mirage_data": dataArray
    };
    res.send(`<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Mirage Island Tracker</title><style>body { background-color: #121212; color: #e0e0e0; font-family: monospace; padding: 15px; margin: 0; } .controls { margin-bottom: 10px; font-size: 14px; user-select: none; } pre { background-color: #181818; padding: 10px; border-radius: 4px; white-space: pre-wrap; word-wrap: break-word; font-size: 13px; margin: 0; }</style></head><body><div class="controls"><label><input type="checkbox" id="prettyPrint" checked onchange="renderJSON()"> Tạo bản in đẹp</label></div><pre id="jsonContent"></pre><script>const rawData = ${JSON.stringify(finalData)}; function renderJSON() { const isPretty = document.getElementById('prettyPrint').checked; const container = document.getElementById('jsonContent'); if (isPretty) { container.textContent = JSON.stringify(rawData, null, 2); } else { container.textContent = JSON.stringify(rawData); } } renderJSON(); setTimeout(() => { location.reload(); }, 8000);</script></body></html>`);
});

app.listen(PORT, () => console.log(`🚀 Web Mirage Island đang chạy tại port ${PORT} (Chỉ Sea 3)`));
