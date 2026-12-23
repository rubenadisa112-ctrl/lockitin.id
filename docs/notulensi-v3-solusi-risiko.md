# Addendum Solusi Risiko — Model Revenue lockitin.id

Pendamping *Notulensi Model Revenue lockitin.id* (20 Desember 2026, versi 3).
Status: rencana mitigasi dan validasi; angka plafon, ambang, dan harga mengikuti S&K 22 Desember 2026 dan dapat dikonfirmasi lewat pilot dan konsultasi hukum.

---

## 1. Prinsip penutup

Setiap risiko ditutup dengan empat lapis kontrol:

1. **Cegah** — aturan produk, kebijakan, dan pembatasan teknis.
2. **Deteksi** — metrik, log audit, dan alarm anomali.
3. **Pulihkan** — penahanan dana (payout ditahan), Dana Jaminan Pembeli, refund, dan tagihan saldo negatif.
4. **Pemilik & indikator** — satu nama penanggung jawab dan satu angka yang dipantau rutin.

Prinsip dasar yang tidak boleh dilanggar:

- Batas kerugian dihitung di muka dan tidak pernah melebihi anggaran risiko platform.
- Kepercayaan hanya dihitung dari bukti yang tidak bisa dibuat sendiri oleh EO: pembeli unik yang tidak terhubung, check-in tervalidasi, dan ulasan dari peserta yang hadir.
- Dana tiket mengalir lewat mitra pembayaran berizin (escrow/split settlement), bukan rekening operasional platform.
- Langganan membeli fitur, bukan kepercayaan; hak pencairan awal ditentukan level kepercayaan.
- Setiap pencairan punya jejak audit; di atas ambang tertentu butuh persetujuan dua orang.

---

## 2. Solusi celah G1–G15

| Kode | Risiko | Solusi konkret | Indikator |
| --- | --- | --- | --- |
| G1 | Langganan dibeli hanya untuk membuka pencairan cepat | Jadwal payout Tahap 1 H-2 dan Tahap 2 H+2 sama untuk semua paket; langganan tidak mengubah jadwal, plafon, atau level kepercayaan; dashboard menampilkan status hak pencairan (level, plafon Tahap 1); batasi 1 klaim payout awal per EO per bulan | % EO berlangganan yang mengklaim payout awal; payout awal / total payout |
| G2 | Farming reputasi lalu kabur di event besar | Event baru dihitung setelah H+2 (Tahap 2) tanpa refund/sengketa dan rating memenuhi ambang; batas pertumbuhan kapasitas/harga ≤ 2× median 90 hari; review manual Level 2→3; batas (c) memakai event sukses terbesar 12 bulan terakhir; auto-freeze bila lonjakan | Tren ukuran/harga event; rasio payout Tahap 1 vs penjualan riwayat |
| G3 | Akun kembar Level 0 | KYC NIK + liveness via mitra (cek Dukcapil), nama rekening wajib sama dengan KYC, satu NIK satu EO; analisis graph relasi EO–pembeli (device, HP, IP, rekening); plafon agregat Level 0 ≤ 50% anggaran risiko; blacklist + retensi data | Jumlah akun per device/NIK; payout ke rekening sama |
| G4 | Beli tiket sendiri & check-in palsu | Definisi pembeli unik tak terhubung (device, instrumen bayar, email, HP, IP, alamat); QR berputar tiap 30 detik; check-in hanya ± 2 jam dari perangkat staf terdaftar; konfirmasi hadir satu ketuk oleh peserta; audit foto acak; 1 tiket per identitas per event; payout ditahan bila anomali | Check-in rate per event; korelasi pembeli–EO; rasio refund |
| G5 | Event fiktif / beda deskripsi | Review manual event pertama (bukti venue, kontrak sewa, sosial media, foto); spot-check acak; hold sengketa 24 jam; tombol lapor + SLA 2×24 jam; ulasan hanya dari peserta check-in; sengketa diselesaikan dari dana yang belum dicairkan atau tagihan ke organizer | Sengketa per event; laporan; waktu respons |
| G6 | Batal/reschedule setelah payout awal | Freeze payout saat tanggal berubah; auto-refund penuh bila batal/ditunda > 7 hari; waterfall: dana belum dicairkan → Dana Jaminan → saldo negatif/tagihan EO; biaya layanan tidak dikenakan bila EO batal; larang reschedule < 7 hari sebelum acara tanpa persetujuan; klausul force majeure | Refund rate; dispute rate; waktu refund |
| G7 | Pengambilalihan akun & ganti rekening | Wajib 2FA untuk login EO dan setiap payout; cooling 3×24 jam ganti rekening + notif email/WA + selfie; selama jeda payout ke rekening lama; whitelist rekening; daftar sesi/perangkat; approval manual di atas ambang | Login anomali; perubahan rekening; payout ke rekening baru |
| G8 | Chargeback / pembayaran palsu | QRIS utama; kartu hanya via mitra dengan 3-D Secure + hold 14 hari; payout hanya dari dana settled; risk scoring + velocity check; blokir BIN/device berisiko; refund hanya ke sumber asal; Dana Jaminan menutup chargeback terlambat | Rasio chargeback (< 0,5%); settlement vs payout |
| G9 | Pencucian uang via beli-refund | Refund hanya ke sumber asal; batas nominal refund per akun/hari; deteksi pola beli-refund; KYC/EDD; sanctions & PEP screening via mitra; kebijakan AML tertulis + compliance officer; retensi catatan; pelaporan via mitra PJP | Alert AML; pola refund berulang |
| G10 | Bot memborong kursi | Maks 1 lock aktif per akun/perangkat per event, maks 4 kursi; verifikasi email/WA; CAPTCHA + rate limit; jeda 30 menit untuk lock tak dibayar; kursi untuk akun belum pernah bayar ≤ 20% kapasitas; antrean token; auto-rilis ke waitlist | Rasio lock tak dibayar; lock per device |
| G11 | Penjualan di luar platform | Jadikan platform alat kerja EO: CRM, broadcast opt-in, membership komunitas, analitik repeat; reputasi/level hanya dari transaksi platform; tiket resmi = QR + perlindungan refund + rekomendasi; komisi 0% di Business; program referral | Rasio sold vs check-in; event berharga tinggi dengan sedikit peserta |
| G12 | Penyalahgunaan data peserta | Opt-in per kanal + frequency cap; ekspor berwatermark + audit log; DPA dengan EO; enkripsi data KYC + akses berbasis peran; retensi & hapus data; SOP notifikasi kebocoran (UU PDP 27/2022); data minimization | Jumlah broadcast/komplain; log ekspor; akses KYC |
| G13 | Kecurangan internal | Dual approval payout > Rp5 juta; pemisahan peran (approver vs pengubah rekening); audit log immutable; rekonsiliasi harian; least privilege + rotasi akses; background check; whistleblowing; audit eksternal berkala | Selisih rekonsiliasi; payout tanpa dual approval |
| G14 | Izin, hukum, pajak | Dana tiket lewat PJP berizin (escrow/split settlement, tidak singgah di rekening operasional); konsultasi lawyer + pajak sebelum launch; halaman nyata Syarat & Ketentuan, Kebijakan Privasi, Kebijakan Refund; perjanjian EO/pembeli; invoice & perlakuan pajak biaya layanan | Review legal selesai; kontrak PJP; halaman legal live |
| G15 | Kesalahan teknis payout | Idempotency key per event+tahap; ledger double-entry; rekonsiliasi otomatis harian + alert; mode manual bila gateway bermasalah; load test sebelum event ramai; backup/DR; runbook; batas nominal per payout | Selisih rekonsiliasi = 0; error rate payout |

---

## 3. Solusi risiko bisnis

| Risiko | Solusi |
| --- | --- |
| Take rate tipis | Campur pendapatan: biaya layanan Rp1.500/pembeli, langganan Pro Rp149.000 & Business Rp349.000, booster di luar kuota, bagi hasil membership komunitas EO, kemitraan venue/sponsor. Pantau ARPU dan komposisi pendapatan per EO. |
| Fee tidak kompetitif | Paket Gratis 3% (setara pasar ± 3,5%), Pro 1%, Business 0%; jangan bersaing di fee — jual payout berbasis reputasi, CRM, dan penemuan audiens. Tambahkan kalkulator penghematan di situs. |
| EO pindah jalur luar | Buat platform menguntungkan: perlindungan refund pembeli, e-tiket QR, rekomendasi minat, CRM/broadcast, pencairan cepat, dan level yang hanya naik dari penjualan platform. Jangan larang — buat tidak menguntungkan. |
| Event gratis tidak menghasilkan | Pakai sebagai corong: opt-in minat → rekomendasi event berbayar, upsell EO ke Pro, booster, sponsor. Ukur konversi peserta gratis → berbayar dalam 60 hari. |
| Eksposur refund | Tahap 1 H-2: 30/40/50/60% dana bersih sesuai level kepercayaan (Level 0 maks. Rp5.000.000; Level 1–3 tanpa batas); Tahap 2 H+2 hanya setelah check-in QR dan tanpa sengketa terbuka; Dana Jaminan (Rp300/tiket) ≥ 2× total plafon Tahap 1 berjalan; batas eksposur ≤ 50% anggaran risiko; payout hanya dari dana settled; auto-refund saat batal; tagihan ke organizer bila dana bersih H+2 lebih kecil dari Tahap 1. |
| Bukan recurring murni | Paket tahunan (10 bulan untuk 12), auto-renew dengan pengingat, fitur lock-in (CRM, membership), dan pendapatan berulang dari membership komunitas. |
| Langganan ditolak pasar | Validasi 15–20 wawancara EO + waitlist berharga; garansi 30 hari untuk upgrade pertama; pilot 1–2 event; komunikasikan Pro sebagai nilai fitur, bukan syarat payout. Target: 5/20 EO berkomitmen. |
| Ambang level menghambat EO jujur | Simulasi ambang sebelum rilis; jalur banding; grace/manual override untuk EO terverifikasi; mulai dengan plafon kecil lalu naik berdasarkan data pilot. |
| Copy situs belum sesuai | Perbarui seluruh copy "Rp 0 biaya tambahan", fee paket lama, serta aturan Tahap 1 H-2 dan Tahap 2 H+2 di beranda, FAQ, booking card, checkout, dashboard, dan halaman legal. |
| Unit economics belum terukur | Hitung margin bersih dengan tarif gateway aktual; buat proyeksi 12 bulan per skenario; catat biaya KYC, dukungan, refund, dan float. |

---

## 4. Risiko tambahan yang belum tercatat

| Risiko | Solusi |
| --- | --- |
| Ketergantungan satu gateway/KYC vendor | Kontrak minimal dua mitra + fallback manual; monitoring SLA vendor. |
| Likuiditas: settlement gateway T+1/T+2 vs janji Tahap 1 H-2 | Kalender kas + buffer 1 bulan; Tahap 1 hanya dari dana yang benar-benar settled. |
| Refund abuse pasca hadir | Dispute window 24 jam, bukti check-in, kebijakan refund eksplisit. |
| Keselamatan/liability acara | Klausul EO, asuransi event, SOP darurat, disclaimer di halaman event. |
| Force majeure (cuaca/erupsi) | Kebijakan reschedule/refund dan asuransi; pengecualian yang jelas di S&K. |
| Brigading ulasan palsu | Ulasan hanya dari peserta check-in, moderasi, tombol lapor, rate limit. |
| Key-person & beban support | SOP, runbook, backup admin, SLA helpdesk, basis pengetahuan. |
| Keamanan siber | MFA staf, rate limit, WAF, pentest, backup teruji, least privilege. |
| Pajak & invoice | Konsultasi pajak; invoice otomatis; perlakuan PPN/PPh biaya layanan dan langganan. |

---

## 5. Parameter kebijakan default (contoh, dapat diubah)

| Parameter | Nilai awal |
| --- | --- |
| Biaya layanan pembeli | Rp1.500 per tiket berbayar (Rp0 untuk event gratis dan tiket refund) |
| Komisi paket | Gratis 3% · Pro 1% · Business 0% (tanpa fee minimum) |
| Langganan | Gratis Rp0 · Pro Rp149.000/bulan · Business Rp349.000/bulan |
| Jadwal pencairan | Tahap 1 H-2: persentase sesuai level dari dana bersih yang sudah terkumpul · Tahap 2 H+2: seluruh sisa dana bersih setelah check-in QR dan tanpa sengketa terbuka |
| Persentase Tahap 1 | Level 0: 30% · Level 1: 40% · Level 2: 50% · Level 3: 60% |
| Dana Jaminan Pembeli | Rp300 per tiket berbayar; target saldo ≥ 2× plafon Tahap 1 berjalan |
| Anggaran risiko | Payout Tahap 1 berjalan ≤ 50% anggaran risiko platform |
| Plafon Tahap 1 | Level 0: maks. Rp5.000.000 · Level 1–3: tanpa batas |
| Syarat level kepercayaan | Level 0: KYC lolos · Level 1: min. 1 event selesai tanpa sengketa · Level 2: min. 3 event, check-in ≥70%, rating baik · Level 3: min. 10 event tanpa sengketa; admin dapat menyesuaikan level |
| Dual approval | Payout > Rp5 juta; perubahan rekening terpisah dari approver |

Rumus Tahap 1 = min(persen_level × dana bersih, batas level), dengan dana bersih = penjualan − komisi − refund dan persen_level 30/40/50/60%; batas hanya Rp5.000.000 untuk Level 0, sedangkan Level 1–3 tanpa batas. Tahap 2 = seluruh sisa dana bersih setelah check-in QR tercatat dan tidak ada sengketa terbuka; bila dana bersih H+2 lebih kecil dari Tahap 1, selisihnya dicatat sebagai tagihan ke organizer. Tiket terjual setelah H-2 masuk Tahap 2; event yang disetujui <2 hari sebelum acara memproses Tahap 1 saat disetujui; dana belum cair ditahan bila event batal, ada sengketa terbuka, atau check-in kosong sampai ditinjau admin.

---

## 6. Indikator & tata kelola

| Indikator | Target / ambang | Pemilik |
| --- | --- | --- |
| Eksposur payout Tahap 1 / anggaran risiko | ≤ 50% | Finance |
| Coverage Dana Jaminan | ≥ 2× plafon Tahap 1 berjalan | Finance |
| Rasio chargeback | < 0,5% | Payments |
| Rasio lock tak dibayar | < 15% | Product |
| Refund & sengketa | < 5% transaksi | Operations |
| Selisih rekonsiliasi harian | 0 | Engineering |
| Check-in rate event | ≥ 70% (syarat Level 2) | Operations |
| Waktu respons sengketa | ≤ 2×24 jam | Support |
| Log ekspor data / akses KYC | 100% tercatat | Compliance |

Ritme: review risiko mingguan (ops + finance), penyesuaian ambang bulanan, red team dan audit eksternal triwulanan.

---

## 7. Roadmap 30/60/90 hari

- **Minggu 1–2** — tetapkan parameter risiko; konsultasi hukum/pajak; pilih PJP; validasi harga via wawancara & waitlist; perbarui copy dan halaman legal situs.
- **Minggu 3–6** — model paket & biaya layanan baru di situs; level kepercayaan (manual dulu); KYC mitra; rekening terverifikasi + 2FA; audit log; rekonsiliasi harian; Dana Jaminan.
- **Minggu 7–10** — sinyal anti-fraud (device, payment instrument, graph), QR dinamis + validasi check-in, consent CRM, alur refund & sengketa.
- **Minggu 11–12** — red team G1–G4 & G10, pilot 1–2 event berbayar, evaluasi indikator dan penyesuaian ambang.

Rencana validasi sebelum lomba tetap mengacu bagian 13 notulensi: 15–20 wawancara EO, waitlist berharga, pilot 1–2 event, uji aturan level, konsultasi hukum/pajak, red team, cek tarif gateway, dan verifikasi tarif kompetitor.
