import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "Kebijakan Refund · lockitin.id",
  description:
    "Kebijakan refund lockitin.id untuk event gratis dan berbayar, pembatalan organizer, pembatalan peserta, pembayaran telat, dan sengketa.",
};

export default function RefundPage() {
  return (
    <LegalLayout
      active="/refund"
      eyebrow="Legal"
      title="Kebijakan refund"
      updatedAt="22 Desember 2026"
      intro="Kebijakan ini menjelaskan kapan tiket dapat direfund, bagaimana perhitungan biaya layanan, serta proses dan waktu pengembalian dana di lockitin.id."
      sections={[
        {
          title: "Ringkasan",
          body: [
            "Biaya layanan pembeli adalah flat Rp2.000 per tiket berbayar. Event gratis tidak memiliki biaya layanan maupun pembayaran sehingga tidak memerlukan refund.",
            "Refund 100% harga tiket diberikan bila organizer membatalkan acara; biaya layanan tidak dikenakan untuk pembatalan organizer. Refund penuh (harga tiket + biaya layanan) juga diberikan bila acara berubah material tanpa persetujuan peserta atau pembayaran masuk setelah kursi terisi orang lain.",
            "Pencairan organizer mengikuti jadwal Tahap 1 H-2 dengan persentase dan plafon sesuai level kepercayaan (Level 0 20% maks. Rp2.000.000, Level 1 40% maks. Rp3.000.000, Level 2 50% maks. Rp5.000.000, Level 3 60% maks. Rp7.500.000) dan Tahap 2 H+2 untuk sisa dana bersih setelah check-in QR dan tidak ada sengketa terbuka. Jadwal ini sama untuk semua paket langganan.",
            "Pada prototipe ini, pembayaran dan refund disimulasikan. Alur dan ketentuan di bawah ini menjelaskan perilaku yang akan diterapkan di produksi.",
          ],
        },
        {
          title: "Pembatalan oleh organizer",
          body: [
            "Bila organizer membatalkan acara, peserta berhak atas refund 100% harga tiket. Biaya layanan tidak dikenakan untuk pembatalan oleh organizer, sehingga biaya layanan yang sudah dibayar ikut dikembalikan. Organizer wajib memberitahukan pembatalan melalui dashboard sesegera mungkin dan selambat-lambatnya 1×24 jam setelah keputusan.",
            "Dana yang belum dicairkan ditahan otomatis. Organizer wajib mengembalikan dana yang sudah dicairkan, termasuk Tahap 1 yang telah diterima; platform akan menagih kembali dari pencairan berikutnya atau dari organizer sesuai perjanjian.",
            "Peserta dapat memilih refund penuh atau kredit tiket untuk acara organizer yang sama bila keduanya disetujui.",
          ],
        },
        {
          title: "Pembatalan oleh peserta",
          body: [
            "Kebijakan pembatalan sukarela mengikuti ketentuan yang ditetapkan organizer pada halaman acara. Bila organizer tidak menetapkan ketentuan khusus, berlaku default berikut: pembatalan 7 hari atau lebih sebelum acara mendapat refund 100% harga tiket; 3–6 hari sebelum acara mendapat refund 50% harga tiket; kurang dari 3 hari sebelum acara tidak mendapat refund.",
            "Untuk pembatalan sukarela oleh peserta, biaya layanan Rp2.000 per tiket tidak dikembalikan karena layanan transaksi telah selesai diproses.",
            "Peserta dapat mengajukan pembatalan melalui halaman Tiket Saya atau menghubungi organizer. Status refund akan tercatat di akun peserta.",
          ],
        },
        {
          title: "Perubahan acara atau pembatalan sepihak",
          body: [
            "Bila organizer mengubah jadwal, lokasi, atau materi acara secara material, peserta akan diberitahu dan berhak memilih mengikuti acara yang telah diubah atau menerima refund 100% (harga tiket + biaya layanan).",
            "Bila peserta tidak dapat hadir karena perubahan tersebut, peserta harus mengajukan refund sebelum acara dimulai. Refund juga diberikan bila acara tidak sesuai dengan informasi yang dipublikasikan secara signifikan dan organizer tidak menyediakan solusi yang wajar.",
          ],
        },
        {
          title: "Pembayaran telat dan kursi sudah terisi",
          body: [
            "Kursi dikunci selama 5 menit. Bila pembayaran masuk setelah timer berakhir namun kursi belum diambil orang lain, sistem tetap mengonfirmasi tiket.",
            "Bila kursi sudah terisi orang lain, transaksi dibatalkan otomatis dan dana dikembalikan 100% termasuk biaya layanan. Pengembalian diproses ke metode pembayaran asal dalam 3–7 hari kerja.",
          ],
        },
        {
          title: "Sengketa dan no-show",
          body: [
            "Peserta dapat mengajukan sengketa seperti acara tidak berlangsung, fasilitas tidak sesuai, atau double-booking dengan bukti pendukung selambat-lambatnya H+2 setelah acara, sebelum Tahap 2 dicairkan.",
            "Tidak ada cadangan dana tambahan setelah Tahap 2. Dana yang belum dicairkan ditahan jika event batal, ada sengketa terbuka, atau check-in kosong. Jika dana bersih saat H+2 lebih kecil dari Tahap 1, selisihnya dicatat sebagai tagihan ke organizer. Admin akan meninjau bukti kedua pihak dan dapat memutuskan refund sebagian atau penuh, serta menyesuaikan level kepercayaan organizer bila diperlukan.",
            "Keputusan admin dapat diajukan banding satu kali dengan bukti baru. Peserta yang tidak hadir (no-show) tanpa pembatalan tidak berhak atas refund.",
          ],
        },
        {
          title: "Proses dan waktu pengembalian dana",
          body: [
            "Refund dikembalikan melalui metode pembayaran asal (QRIS atau rekening bank terkait) setelah disetujui. Waktu proses mengikuti penyedia pembayaran, umumnya 3–14 hari kerja.",
            "Biaya layanan tidak dikenakan untuk pembatalan organizer, perubahan material acara, kegagalan sistem, atau kursi sudah terisi, sehingga ikut dikembalikan bila sudah dibayar. Biaya layanan tidak dikembalikan untuk pembatalan sukarela peserta.",
            "Status refund dapat dipantau melalui halaman Tiket Saya dan akan diberitahukan melalui email atau WhatsApp terdaftar.",
          ],
        },
        {
          title: "Kontak",
          body: [
            "Untuk pertanyaan atau pengajuan refund yang belum tercakup di atas, hubungi halo@lockitin.id dengan menyertakan Order ID dan bukti pendukung.",
          ],
        },
      ]}
    />
  );
}
