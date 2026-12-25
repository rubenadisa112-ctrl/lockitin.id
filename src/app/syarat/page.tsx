import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";
import { PLAN_BENEFITS } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan · lockitin.id",
  description:
    "Syarat dan ketentuan penggunaan platform micro-event lockitin.id, termasuk biaya layanan, komisi paket organizer, benefit paket, dan aturan pencairan dana Tahap 1 H-2 sesuai level kepercayaan serta Tahap 2 H+2.",
};

export default function SyaratPage() {
  return (
    <LegalLayout
      active="/syarat"
      eyebrow="Legal"
      title="Syarat & ketentuan"
      updatedAt="22 Desember 2026"
      intro="Syarat ini mengatur penggunaan lockitin.id sebagai platform yang mempertemukan organizer micro-event lokal Bali dengan peserta. Dengan membuat akun, membeli tiket, atau menjadi organizer, kamu menyetujui ketentuan di bawah ini."
      sections={[
        {
          title: "Ruang lingkup layanan",
          body: [
            "lockitin.id adalah platform perantara yang membantu organizer mempublikasikan micro-event, menjual tiket, mengelola kursi dan check-in, serta menyalurkan dana penjualan. Acara tetap diselenggarakan dan menjadi tanggung jawab organizer.",
            "Pada prototipe ini, pembayaran QRIS, ledger, dan pencairan dana disimulasikan. Fitur yang menandai simulasi akan diberi label yang jelas di antarmuka.",
          ],
        },
        {
          title: "Akun dan peran pengguna",
          body: [
            "Terdapat tiga peran: peserta, organizer, dan admin. Peserta dapat mencari event, membeli tiket, menyimpan minat, dan checkout menggunakan data yang benar dan terkini.",
            "Organizer wajib mengajukan komunitas, melengkapi verifikasi KYC (identitas dan rekening bank atas nama organizer), serta mendapat persetujuan admin sebelum event dapat tayang. Satu akun hanya boleh mewakili satu entitas organizer kecuali disetujui admin.",
          ],
        },
        {
          title: "Tiket, harga, dan biaya layanan pembeli",
          body: [
            "Harga tiket ditetapkan oleh organizer. Pembeli membayar harga tiket ditambah biaya layanan flat Rp2.000 per tiket berbayar. Biaya layanan tidak dikenakan pada event gratis, tiket yang direfund karena pembatalan organizer, atau pembayaran yang gagal karena kursi sudah terisi.",
            "Rincian harga tiket, jumlah tiket, biaya layanan, dan total bayar selalu ditampilkan sebelum pembayaran dikonfirmasi. Kursi dikunci selama 5 menit (seat lock) dan otomatis dilepas bila pembayaran tidak diselesaikan.",
            "Satu kursi hanya dapat dimiliki satu peserta (zero double-book). E-tiket diterbitkan setelah pembayaran terkonfirmasi dan wajib ditunjukkan saat check-in.",
          ],
        },
        {
          title: "Paket organizer, komisi, dan booster",
          body: [],
          table: {
            headers: ["Benefit", "Gratis", "Pro", "Business"],
            rows: PLAN_BENEFITS.map((benefit) => [
              benefit.label,
              benefit.values.Gratis,
              benefit.values.Pro,
              benefit.values.Business,
            ]),
          },
          afterTable: [
            "Langganan tidak mengubah jadwal pencairan, persentase pencairan, atau level kepercayaan.",
            "Komisi dihitung dari harga tiket dan dipotong dari dana payout organizer. Biaya layanan pembeli tidak termasuk dasar perhitungan komisi dan tidak mengurangi pendapatan organizer. Tidak ada biaya minimum transaksi.",
            "Booster di luar kuota gratis dikenakan biaya highlight Rp49.000 atau banner Rp99.000 per penayangan. Pada prototipe ini, aktivasi paket dan booster disimulasikan di memori.",
          ],
        },
        {
          title: "Pencairan dana dan level kepercayaan",
          body: [
            "Dana penjualan tiket ditahan platform hingga jadwal pencairan. Dana bersih adalah penjualan harga tiket dikurangi komisi dan refund. Jadwalnya sama untuk semua event berbayar:",
            "Tahap 1 (H-2): persentase sesuai level kepercayaan dari dana bersih yang sudah terkumpul, untuk organizer yang lolos KYC dan eventnya disetujui admin.",
            "Tahap 2 (H+2): seluruh sisa dana bersih, setelah check-in QR tercatat dan tidak ada sengketa terbuka.",
            "Setiap level memiliki plafon Tahap 1 per acara (Level 0 maks. Rp2.000.000, Level 1 Rp3.000.000, Level 2 Rp5.000.000, Level 3 Rp7.500.000). Sisanya cair di Tahap 2.",
            "Jika ada sengketa atau check-in tidak tercatat, dana yang belum cair ditahan sampai ditinjau admin.",
            "Level kepercayaan:",
          ],
          table: {
            headers: ["Level", "Syarat", "Tahap 1 (H-2)", "Plafon per acara"],
            rows: [
              ["0 (Baru)", "KYC lolos", "20%", "Rp2.000.000"],
              ["1 (Terbukti)", "Minimal 1 event selesai tanpa sengketa", "40%", "Rp3.000.000"],
              [
                "2 (Tepercaya)",
                "Minimal 3 event, check-in minimal 70%, rating baik",
                "50%",
                "Rp5.000.000",
              ],
              ["3 (Mitra)", "Minimal 10 event tanpa sengketa", "60%", "Rp7.500.000"],
            ],
          },
          afterTable: [
            "Admin dapat menyesuaikan level berdasarkan riwayat event, check-in, rating, dan sengketa.",
            "Pada prototipe ini ledger dan jadwal pencairan merupakan simulasi. Di produksi, pencairan akan dilakukan melalui penyedia disbursement berizin setelah verifikasi legal.",
          ],
        },
        {
          title: "Jaminan peserta",
          body: [
            "Jika event dibatalkan organizer, peserta menerima refund 100% harga tiket, dan biaya layanan tidak dikenakan. Organizer wajib mengembalikan dana yang sudah dicairkan.",
          ],
        },
        {
          title: "Kewajiban organizer",
          body: [
            "Organizer wajib memberikan informasi acara yang akurat (judul, deskripsi, jadwal, lokasi, kapasitas, harga), memiliki izin lokasi bila diperlukan, serta mematuhi standar keselamatan dan layanan.",
            "Organizer wajib memproses check-in peserta dengan QR, menanggapi pertanyaan dan sengketa secara wajar, serta tidak melakukan double-booking atau mengalihkan transaksi di luar platform untuk menghindari komisi.",
            "Event yang tidak memenuhi validasi dapat ditahan, diminta diperbaiki, atau ditolak oleh admin. Pelanggaran berulang dapat menurunkan level kepercayaan atau menonaktifkan akun.",
          ],
        },
        {
          title: "Kewajiban peserta",
          body: [
            "Peserta wajib mengisi data reservasi yang benar, menjaga e-tiket, dan hadir sesuai jadwal. Peserta wajib mematuhi aturan lokasi dan arahan organizer selama acara berlangsung.",
            "Peserta dilarang menjual kembali tiket secara tidak sah, menggunakan tiket milik orang lain tanpa sepengetahuan organizer, atau melakukan tindakan yang mengganggu peserta lain.",
          ],
        },
        {
          title: "Konten dan perilaku terlarang",
          body: [
            "Dilarang mengunggah konten ilegal, menyesatkan, mengandung penipuan, spam, ujaran kebencian, pelecehan, atau melanggar hak kekayaan intelektual pihak lain.",
            "lockitin.id dapat menghapus konten, menahan pencairan, atau menangguhkan akun yang melanggar ketentuan ini, hukum yang berlaku, atau kebijakan penyedia pembayaran.",
          ],
        },
        {
          title: "Perubahan dan kontak",
          body: [
            "Ketentuan ini dapat diperbarui seiring perubahan produk atau regulasi. Perubahan material akan diberitahukan melalui halaman ini dan/atau email terdaftar sebelum berlaku.",
            "Pertanyaan mengenai syarat dan ketentuan dapat dikirim ke halo@lockitin.id.",
          ],
        },
      ]}
    />
  );
}
