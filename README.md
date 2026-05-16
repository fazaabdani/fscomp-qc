# FS Comp QC Tools

Aplikasi ringan untuk `qc.fscomp.id`.

Isi:
- Dashboard QC
- Form QC Laptop
- Data hasil QC lokal browser
- Export CSV/JSON
- Keyboard Tester
- LCD / Dead Pixel Tester
- Speaker Tester
- Microphone Tester
- Webcam Tester
- Mouse / Touchpad Tester
- Battery Estimator
- SSD Health Helper
- Network Tester
- Install Checklist

## Cara deploy di Coolify

1. Buat repository baru di GitHub: `fscomp-qc`
2. Upload semua file di folder ini ke repo tersebut.
3. Di Coolify: New Resource > Application > GitHub Repository.
4. Pilih repo `fscomp-qc`.
5. Build Pack: Dockerfile.
6. Domain: `https://qc.fscomp.id`
7. Deploy.
8. Di Cloudflare buat DNS:
   - Type: A
   - Name: `qc`
   - Content: IP VPS
   - Proxy: bisa DNS only dulu sampai SSL beres.

## Catatan penting

- Webcam dan microphone perlu HTTPS.
- Data QC versi awal tersimpan di browser/localStorage.
- Export CSV/JSON dipakai untuk backup.
- Foto unit sebaiknya disimpan di Google Drive 5TB, lalu linknya ditempel di form.
- Versi berikutnya bisa disambungkan ke Google Sheets/n8n/API.
