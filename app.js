// Konfigurasi broker dan topic harus sama dengan firmware ESP32.
const MQTT_URL = "wss://broker.hivemq.com:8884/mqtt";
const MQTT_TOPIC = "device-architect/demo-esp32/temp-A01";
const MAX_POINTS = 30;
const el = (id) => document.getElementById(id);
let messageCount = 0;
const labels = [], values = [];

const chart = new Chart(el("temperatureChart"), {
  type: "line",
  data: { labels, datasets: [{ label: "Temperatur", data: values, borderColor: "#3768d8",
    backgroundColor: "rgba(55,104,216,.10)", borderWidth: 2, fill: true, tension: .32, pointRadius: 3 }] },
  options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
    scales: { x: { grid: { display: false }, ticks: { color: "#8993a5", maxTicksLimit: 7 } },
      y: { grid: { color: "#edf0f5" }, ticks: { color: "#8993a5" }, title: { display: true, text: "°C" } } } }
});

function setConnection(state, text) {
  const pill = el("connectionPill");
  pill.classList.remove("connected", "disconnected");
  if (state === "connected") pill.classList.add("connected");
  if (state === "disconnected") pill.classList.add("disconnected");
  el("connectionText").textContent = text;
}
function formatUptime(ms) {
  if (!Number.isFinite(ms)) return "--";
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 3600)}j ${Math.floor((s % 3600) / 60)}m ${s % 60}d`;
}
function showPayload(data) {
  if (typeof data.temperature !== "number" || typeof data.humidity !== "number") {
    el("notice").textContent = "Pesan diterima, tetapi field suhu/kelembapan tidak valid."; return;
  }
  el("temperature").textContent = data.temperature.toFixed(1);
  el("humidity").textContent = data.humidity.toFixed(1);
  el("fanStatus").textContent = String(data.fan ?? "--").toUpperCase();
  el("sensorStatus").textContent = data.sensor_status ?? "OK";
  el("sequence").textContent = `Sequence: ${data.sequence ?? "--"}`;
  el("sequenceInfo").textContent = data.sequence ?? "--";
  el("uptime").textContent = formatUptime(Number(data.uptime_ms));
  el("lastUpdate").textContent = new Date().toLocaleTimeString("id-ID");
  messageCount++;
  el("messageCount").textContent = messageCount;
  const hot = data.temperature > 30;
  el("temperatureState").textContent = hot ? "Di atas ambang kontrol" : "Dalam batas normal";
  el("temperatureState").style.color = hot ? "#c94b4b" : "#16845b";
  el("fanStatus").style.color = String(data.fan).toUpperCase() === "ON" ? "#16845b" : "#172033";
  el("fanDescription").textContent = String(data.fan).toUpperCase() === "ON" ? "Pendinginan aktif" : "Pendinginan tidak aktif";
  el("notice").textContent = `Pesan MQTT terakhir diterima. Sensor: ${data.sensor_status ?? "tidak diketahui"}.`;
  labels.push(new Date().toLocaleTimeString("id-ID"));
  values.push(data.temperature);
  if (labels.length > MAX_POINTS) { labels.shift(); values.shift(); }
  chart.update("none");
}

// ID unik untuk setiap tab browser agar tidak bentrok dengan client lain.
const client = mqtt.connect(MQTT_URL, {
  clientId: `web-dashboard-${Math.random().toString(16).slice(2, 10)}`,
  clean: true, connectTimeout: 10000, reconnectPeriod: 3000, keepalive: 60
});
client.on("connect", () => {
  setConnection("connected", "Broker terhubung");
  el("notice").textContent = "Terhubung ke HiveMQ. Menunggu data ESP32...";
  client.subscribe(MQTT_TOPIC, { qos: 0 }, (err) => {
    el("notice").textContent = err ? `Subscribe gagal: ${err.message}` : `Subscribe aktif: ${MQTT_TOPIC}`;
  });
});
client.on("reconnect", () => setConnection("connecting", "Menyambungkan ulang..."));
client.on("offline", () => setConnection("disconnected", "Offline"));
client.on("close", () => setConnection("disconnected", "Koneksi tertutup"));
client.on("error", (err) => { setConnection("disconnected", "Koneksi bermasalah"); console.error(err); });
client.on("message", (topic, message) => {
  if (topic !== MQTT_TOPIC) return;
  try { showPayload(JSON.parse(message.toString())); }
  catch (err) { console.error("JSON tidak valid:", err); el("notice").textContent = "Format JSON tidak valid."; }
});
window.addEventListener("beforeunload", () => client.end(true));
