import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "Kebijakan Privasi · lockitin.id",
  description:
    "Kebijakan privasi lockitin.id: data yang dikumpulkan, tujuan penggunaan, berbagi data dengan organizer, keamanan, dan hak subjek data menurut UU PDP.",
};

export default function PrivasiPage() {
  return (
    <LegalLayout
      active="/privasi"
      eyebrow="Legal"
      title="Kebijakan privasi"
      updatedAt="22 Desember 2026"
      intro="Kebijakan ini menjelaskan bagaimana lockitin.id mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi pengguna sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)."
      sections={[
        {
          title: "Data pribadi yang kami kumpulkan",
          body: [
            "Data akun dan identitas: nama, alamat email, kata sandi terenkripsi, nomor WhatsApp, foto profil (opsional), dan minat yang kamu pilih.",
            "Data transaksi: event yang diikuti, jumlah tiket, riwayat pembayaran, kode tiket, status check-in, rating dan ulasan yang kamu tulis, serta preferensi notifikasi.",
            "Data organizer: nama komunitas, handle media sosial, profil Instagram, dokumen KYC (KTP/paspor, rekening bank), lokasi acara, dan riwayat penyelenggaraan event.",
            "Data teknis: alamat IP, jenis perangkat/browser, waktu akses, dan log aktivitas yang diperlukan untuk keamanan serta pencegahan penyalahgunaan.",
          ],
        },
        {
          title: "Dasar dan tujuan penggunaan data",
          body: [
            "Menjalankan layanan: membuat dan mengelola akun, memproses seat lock, menerbitkan e-tiket, memfasilitasi check-in QR, serta menghitung komisi, biaya layanan, dan payout.",
            "Personalisasi: menampilkan rekomendasi event, filter “Untukmu”, label “Cocok untukmu”, dan banner yang relevan berdasarkan minat yang kamu pilih.",
            "Keamanan dan pencegahan fraud: mendeteksi transaksi mencurigakan, double-booking, penyalahgunaan kode tiket, dan pelanggaran ketentuan.",
            "Komunikasi: mengirim informasi transaksi (konfirmasi tiket, perubahan atau pembatalan acara) melalui email/WhatsApp, serta informasi produk bila kamu menyetujuinya.",
            "Kewajiban hukum: memenuhi permintaan otoritas berwenang, audit, dan pelaporan yang diwajibkan regulasi.",
          ],
        },
        {
          title: "Berbagi data dengan pihak lain",
          body: [
            "Organizer acara yang kamu ikuti menerima data yang diperlukan untuk check-in dan kebutuhan acara: nama peserta, kontak, jumlah tiket, dan status check-in. Organizer wajib menjaga kerahasiaan data tersebut.",
            "Kami dapat membagikan data terbatas kepada penyedia layanan yang membantu operasional, seperti penyedia hosting, database, email/WhatsApp gateway, dan penyedia pembayaran QRIS. Mereka hanya memproses data sesuai instruksi kami.",
            "Kami tidak menjual data pribadi. Data hanya dibagikan kepada pihak berwenang bila diwajibkan hukum atau untuk melindungi hak dan keselamatan pengguna.",
          ],
        },
        {
          title: "Penyimpanan dan keamanan data",
          body: [
            "Data disimpan di infrastruktur yang menerapkan enkripsi saat transmisi, kontrol akses berbasis peran, dan pencatatan aktivitas admin. Data KYC hanya dapat diakses admin yang berwenang.",
            "Data disimpan selama akun aktif dan selama diperlukan untuk keperluan transaksi, sengketa, atau kewajiban hukum. Setelah itu data dihapus atau dianonimkan secara aman.",
          ],
        },
        {
          title: "Hak subjek data pribadi",
          body: [
            "Sesuai UU PDP, kamu berhak mengakses dan memperoleh salinan data pribadimu, memperbaiki data yang tidak akurat, meminta penghapusan, menarik persetujuan pemrosesan, mengajukan keberatan atas pemrosesan tertentu, dan meminta portabilitas data.",
            "Permintaan dapat dikirim ke halo@lockitin.id dengan menyertakan identitas yang dapat diverifikasi. Kami akan menanggapi dalam waktu maksimal 3×24 jam kerja dan menyelesaikan permintaan sesuai ketentuan hukum yang berlaku.",
          ],
        },
        {
          title: "Cookie dan teknologi serupa",
          body: [
            "Pada prototipe ini, kami menggunakan penyimpanan browser (cookie/localStorage) untuk menjaga sesi login, preferensi tampilan, dan minat yang kamu pilih. Kamu dapat menghapusnya melalui pengaturan browser.",
            "Kami dapat menggunakan data agregat untuk memahami performa fitur dan meningkatkan layanan tanpa mengidentifikasi kamu secara pribadi.",
          ],
        },
        {
          title: "Data anak",
          body: [
            "Layanan ditujukan untuk pengguna berusia 18 tahun atau lebih. Pengguna di bawah 18 tahun wajib mendapatkan izin orang tua atau wali. Bila kami mengetahui adanya data anak tanpa izin yang sah, data akan dihapus.",
          ],
        },
        {
          title: "Perubahan dan kontak",
          body: [
            "Kebijakan ini dapat diperbarui seiring perubahan layanan atau regulasi. Perubahan material akan ditandai pada tanggal pembaruan di halaman ini.",
            "Pertanyaan, permintaan hak subjek data, atau pengaduan privasi dapat dikirim ke halo@lockitin.id.",
          ],
        },
      ]}
    />
  );
}
