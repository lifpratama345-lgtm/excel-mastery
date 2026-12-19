import { ExerciseSegmentTag, LearningTrack } from '../types/excel';

export interface LearningTrackOption {
  id: LearningTrack;
  label: string;
  shortLabel: string;
  description: string;
  segmentFocus: ExerciseSegmentTag[];
  recommendedMiniProjectIds: [string, string];
}

export const LEARNING_TRACKS: LearningTrackOption[] = [
  {
    id: 'office',
    label: 'Kerja di Kantor / Cari Kerja',
    shortLabel: 'Kerja di Kantor',
    description: 'Fokus rekap HR, admin, keuangan kantor, dan lookup data vendor.',
    segmentFocus: ['Kantor'],
    recommendedMiniProjectIds: ['hr-attendance-tracker', 'sales-report-automation'],
  },
  {
    id: 'umkm',
    label: 'Kelola Bisnis / UMKM',
    shortLabel: 'Bisnis / UMKM',
    description: 'Fokus hitung HPP, margin untung, omzet channel, dan pantau stok.',
    segmentFocus: ['UMKM'],
    recommendedMiniProjectIds: ['financial-cashflow-hpp', 'inventory-reorder-alert'],
  },
  {
    id: 'student',
    label: 'Tugas Kuliah / Skripsi',
    shortLabel: 'Kuliah / Skripsi',
    description: 'Fokus nilai bobot SKS, grade otomatis, dan olah data kuesioner.',
    segmentFocus: ['Mahasiswa'],
    recommendedMiniProjectIds: ['rekap-nilai-ipk', 'olah-data-kuesioner'],
  },
  {
    id: 'beginner',
    label: 'Belajar dari Nol',
    shortLabel: 'Belajar dari Nol',
    description: 'Mulai santai dari budget pribadi, pengeluaran harian, dan dasar Excel.',
    segmentFocus: ['Dasar'],
    recommendedMiniProjectIds: ['budget-bulanan-tabungan', 'sales-report-automation'],
  },
];

/**
 * Dynamic Week card descriptions tailored to each Learning Track
 * while preserving the core Excel formulas and 12-week progression.
 */
export const MODULE_DESCRIPTIONS_BY_TRACK: Record<
  LearningTrack,
  Record<string, string>
> = {
  office: {
    'm1-w1':
      'Dasar referensi sel, operasi + - * /, dan format Rupiah untuk rekap pengeluaran kantor & nota admin.',
    'm1-w2':
      'Otomatisasi total payroll, rata-rata lembur, dan rekap budget departemen dengan SUM, AVERAGE, dan SUMIFS.',
    'm1-w3':
      'Hitung keterlambatan absensi HR dengan COUNTIFS, validasi KPI, dan tangani error laporan dengan IF & IFERROR.',
    'm1-w4':
      'Rapikan data karyawan & database admin yang berantakan memakai TRIM, PROPER, dan penggabungan teks TEXTJOIN.',
    'm2-w1':
      'Cocokkan kode vendor dan daftar harga pengadaan secara instan lintas sheet dengan XLOOKUP dan VLOOKUP.',
    'm2-w2':
      'Pencarian dua arah fleksibel untuk laporan HR/Finance menggunakan INDEX MATCH dan pembobotan SUMPRODUCT.',
    'm2-w3':
      'Kelola tenggat proyek, masa kontrak karyawan, dan rekap lembur bulanan memakai DATEDIF dan EOMONTH.',
    'm2-w4':
      'Rangkum ribuan baris laporan penjualan & absensi menjadi tabel eksekutif siap presentasi dengan Pivot Table.',
    'm3-w1':
      'Filter otomatis data transaksi cabang dan laporan keuangan aktif menggunakan FILTER, SORT, dan UNIQUE.',
    'm3-w2':
      'Bangun KPI kinerja divisi dan simulasi skenario gaji/biaya profesional dengan Power Query dasar.',
    'm3-w3':
      'Sajikan dashboard manajemen interaktif lengkap dengan slicer departemen dan grafik tren bulanan.',
    'm3-w4':
      'Proyek akhir: susun laporan HR Attendance & Finance Automation siap masuk ke portofolio kerja.',
  },
  umkm: {
    'm1-w1':
      'Mulai dari dasar referensi sel, hitung modal & harga jual (+ - * /), serta format Rp untuk catatan toko harian.',
    'm1-w2':
      'Rekap omzet harian per channel (Shopee, TikTok, Offline) dengan SUMIF serta hitung HPP & margin untung kotor.',
    'm1-w3':
      'Buat alert otomatis status stok "Restock" atau "Aman" dengan rumus IF dan cegah error perhitungan margin.',
    'm1-w4':
      'Rapikan nama pelanggan, nomor WhatsApp, dan katalog SKU produk memakai TRIM, PROPER, dan TEXTJOIN.',
    'm2-w1':
      'Tarik harga modal supplier dan SKU produk otomatis ke nota penjualan menggunakan XLOOKUP dan VLOOKUP.',
    'm2-w2':
      'Bandingkan performa profit per varian produk & supplier dengan INDEX MATCH dan rata-rata tertimbang SUMPRODUCT.',
    'm2-w3':
      'Catat jatuh tempo hutang supplier, siklus restock mingguan, dan rekap omzet bulanan otomatis.',
    'm2-w4':
      'Ketahui produk paling laris dan hari jualan teramai di Shopee/TikTok/Offline lewat ringkasan Pivot Table.',
    'm3-w1':
      'Saring otomatis daftar barang menipis dan pesanan belum lunas memakai rumus dinamis FILTER dan SORT.',
    'm3-w2':
      'Simulasikan target promo diskon, BEP, dan proyeksi arus kas toko 3 bulan ke depan dengan rapi.',
    'm3-w3':
      'Bangun dashboard omzet, HPP, dan laba bersih UMKM yang mudah dibaca pemilik bisnis setiap hari.',
    'm3-w4':
      'Proyek akhir: lengkapi template Financial Cashflow & Inventory Alert siap pakai untuk usahamu.',
  },
  student: {
    'm1-w1':
      'Kenali sel, aritmatika dasar (+ - * /), SUM, dan AVERAGE menggunakan contoh uang saku kost & patungan tugas.',
    'm1-w2':
      'Hitung rata-rata nilai kuliah (AVERAGE), nilai tengah kuesioner (MEDIAN), dan rekap data survei per kategori.',
    'm1-w3':
      'Konversi nilai akhir ke grade huruf A/B/C/D otomatis dengan IFS dan hitung jawaban "Setuju" via COUNTIF.',
    'm1-w4':
      'Bersihkan data responden skripsi dari spasi berlebih dan huruf tidak rapi memakai TRIM, PROPER, dan TEXTJOIN.',
    'm2-w1':
      'Gabungkan kode mata kuliah, NIM mahasiswa, atau kode responden antar tabel secara rapi dengan XLOOKUP & VLOOKUP.',
    'm2-w2':
      'Hitung IPK tertimbang bobot SKS otomatis menggunakan SUMPRODUCT serta lookup tabel penelitian dengan INDEX MATCH.',
    'm2-w3':
      'Olah timestamp pengisian Google Form, lama pengerjaan survei, dan jadwal deadline tugas akhir.',
    'm2-w4':
      'Buat tabulasi silang (crosstab) demografi responden skripsi cepat dan bebas salah hitung memakai Pivot Table.',
    'm3-w1':
      'Pisahkan otomatis data responden valid berdasarkan fakultas, kota, atau usia dengan FILTER dan UNIQUE.',
    'm3-w2':
      'Susun tabel statistik deskriptif ringkas (Mean, Median, Min, Max, Standar Deviasi) siap tempel ke Bab 4.',
    'm3-w3':
      'Rancang grafik distribusi Likert & visualisasi temuan penelitian yang bersih untuk slide sidang skripsi.',
    'm3-w4':
      'Proyek akhir: selesaikan template Rekap Nilai & IPK serta Olah Data Kuesioner Skripsi siap digunakan.',
  },
  beginner: {
    'm1-w1':
      'Mulai santai dari referensi sel, hitung belanja warung (+ - * /), uang jajan, dan budget rumah tangga dalam Rp.',
    'm1-w2':
      'Jumlahkan pengeluaran bulanan, cari rata-rata uang makan, dan kelompokkan pos belanja dengan SUMIF.',
    'm1-w3':
      'Cek otomatis apakah pengeluaran masih "Aman" atau "Boros" memakai rumus IF sederhana dan ramah pemula.',
    'm1-w4':
      'Rapikan catatan daftar belanja, kontak, dan nama dengan huruf kapital yang konsisten via TRIM & PROPER.',
    'm2-w1':
      'Belajar mencari data dari daftar tabel lain tanpa scroll manual menggunakan XLOOKUP dan VLOOKUP langkah demi langkah.',
    'm2-w2':
      'Pahami cara menggabungkan rumus pencari INDEX MATCH dan perkalian total otomatis dengan contoh sehari-hari.',
    'm2-w3':
      'Hitung sisa hari menuju gajian, target tabungan, dan pengingat tagihan bulanan memakai rumus tanggal dasar.',
    'm2-w4':
      'Ubah catatan keuangan harian yang panjang menjadi ringkasan kategori super cepat lewat Pivot Table.',
    'm3-w1':
      'Tampilkan otomatis pos pengeluaran terbesar atau daftar wishlist prioritas menggunakan rumus FILTER.',
    'm3-w2':
      'Latih kebiasaan merapikan tabel dan menyusun rencana tabungan bulanan dengan tampilan spreadsheet profesional.',
    'm3-w3':
      'Buat grafik sederhana untuk memantau tabungan dan pengeluaran pribadi agar lebih mudah dipahami.',
    'm3-w4':
      'Proyek akhir: bawa pulang template Budget Bulanan & Tabungan siap pakai untuk mengatur keuangan pribadimu.',
  },
};

export function getLearningTrackOption(
  track: LearningTrack | null
): LearningTrackOption | null {
  if (!track) return null;
  return LEARNING_TRACKS.find((t) => t.id === track) ?? null;
}

export function getModuleDescriptionForTrack(
  moduleId: string,
  fallbackDescription: string,
  track: LearningTrack | null
): string {
  if (!track) return fallbackDescription;
  return MODULE_DESCRIPTIONS_BY_TRACK[track]?.[moduleId] ?? fallbackDescription;
}

export function isBadgeRecommendedForTrack(
  badgeId: string,
  track: LearningTrack | null
): boolean {
  const opt = getLearningTrackOption(track);
  if (!opt) return false;
  return opt.recommendedMiniProjectIds.includes(badgeId);
}

export function sortBadgesForTrack<T extends { id: string }>(
  badges: T[],
  track: LearningTrack | null
): T[] {
  const opt = getLearningTrackOption(track);
  if (!opt) return badges;
  const priority = opt.recommendedMiniProjectIds;
  return [...badges].sort((a, b) => {
    const aIdx = priority.indexOf(a.id);
    const bIdx = priority.indexOf(b.id);
    const aScore = aIdx === -1 ? 99 : aIdx;
    const bScore = bIdx === -1 ? 99 : bIdx;
    return aScore - bScore;
  });
}

export function getSegmentBadgeStyle(segment: ExerciseSegmentTag): string {
  switch (segment) {
    case 'Kantor':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'UMKM':
      return 'bg-amber-soft text-on-amber-soft border-amber-accent/30';
    case 'Mahasiswa':
      return 'bg-violet-50 text-violet-800 border-violet-200';
    case 'Dasar':
    default:
      return 'bg-mint-soft text-emerald-deep border-mint-tint';
  }
}

export function getLearningTrackStorageKey(userId: string): string {
  return `excelmastery_learning_track_v1_${userId}`;
}

export function isValidLearningTrack(val: unknown): val is LearningTrack {
  return val === 'office' || val === 'umkm' || val === 'student' || val === 'beginner';
}

export function loadLocalLearningTrack(userId: string): LearningTrack | null {
  try {
    const raw = window.localStorage.getItem(getLearningTrackStorageKey(userId));
    return isValidLearningTrack(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveLocalLearningTrack(
  userId: string,
  track: LearningTrack
): void {
  try {
    window.localStorage.setItem(getLearningTrackStorageKey(userId), track);
  } catch {
    // Ignore storage quota errors in restricted iframe environments
  }
}
