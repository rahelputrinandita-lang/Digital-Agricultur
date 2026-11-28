# Digital Agriculture PWA

PWA monitoring kondisi tanah dan pencahayaan tanaman menggunakan ESP32, FC-28, BH1750, dan Blynk IoT.

## Menjalankan
- Untuk uji cepat, buka folder ini di Google Antigravity.
- Jalankan melalui local development server (misalnya Live Server atau `python -m http.server 8000`).
- Buka `http://localhost:8000`.
- PWA/service worker memerlukan localhost atau HTTPS.

## Mode saat ini
`app.js` menggunakan `CONFIG.DEMO_MODE: true`, sehingga dashboard menampilkan data simulasi.

## Integrasi backend berikutnya
Ubah `DEMO_MODE` menjadi `false` setelah backend siap. Frontend akan meminta:
`GET /api/latest`

Format JSON:
```json
{
  "moisture": 2180,
  "light": 1240,
  "timestamp": "2026-11-28T08:00:00.000Z"
}
```
`moisture` untuk sementara adalah ADC mentah FC-28, bukan persen. Backend harus mengambil nilai Blynk V0 dan V1, lalu mengembalikan format di atas. Simpan Blynk Auth Token di environment backend, jangan di frontend.

## Fitur
- Dashboard sensor
- Grafik dan riwayat lokal (maksimum 20 pembacaan)
- Analisis DIKW
- Rekomendasi kondisi tanaman
- Mode simulasi dan struktur integrasi backend
- Manifest dan service worker PWA
