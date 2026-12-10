# IoT Temperature Monitoring Dashboard

Dashboard web minimal untuk menerima data ESP32 melalui HiveMQ MQTT over Secure WebSocket.

## File
- `index.html`: struktur halaman.
- `style.css`: tampilan responsif.
- `app.js`: koneksi MQTT, parsing JSON, dan grafik.

## Konfigurasi
- Browser -> broker: `wss://broker.hivemq.com:8884/mqtt`
- Topic: `device-architect/demo-esp32/temp-A01`
- ESP32 -> broker tetap menggunakan TCP port `1883`.

## Menjalankan lokal
Buka `index.html` di browser atau gunakan ekstensi Live Server di VS Code.

## Deploy online dengan GitHub Pages
1. Buat repository GitHub baru, misalnya `iot-temperature-dashboard`.
2. Upload ketiga file (`index.html`, `style.css`, `app.js`) ke root repository.
3. Buka Settings -> Pages.
4. Pada Build and deployment pilih Deploy from a branch.
5. Pilih branch `main` dan folder `/ (root)`, lalu Save.
6. Setelah deployment selesai, buka URL `https://USERNAME.github.io/iot-temperature-dashboard/`.

## Catatan penting
- Public broker HiveMQ bersifat publik. Jangan gunakan data sensitif.
- Topic harus sama persis dengan topic pada firmware ESP32.
- Dashboard menerima pesan setiap kali ESP32 publish. Dengan firmware saat ini, pembaruan normalnya setiap 60 detik.
- Status koneksi yang ditampilkan adalah koneksi browser ke broker, bukan status Wi-Fi ESP32.
- Jika browser gagal membuka WebSocket, periksa jaringan, firewall, ekstensi pemblokir, dan Console browser.
- Untuk produksi, gunakan broker privat, autentikasi, ACL topic, dan jangan menaruh kredensial rahasia pada JavaScript publik.
