import { GridCell, LearningTrack, PracticeExercise } from '../types/excel';

interface TrackExerciseVariant {
  title?: string;
  instruction?: string;
  successDetail?: string;
  /**
   * Optional overrides for text label cells only (headers / descriptions).
   * NEVER override numeric values, formula target cells, or string criteria
   * referenced by the expected formula so grading stays 100% identical.
   */
  gridLabels?: Record<string, string>;
}

const RECOMMENDED_BADGE_LABELS: Record<LearningTrack, string> = {
  office: 'Direkomendasikan · Kantor',
  umkm: 'Direkomendasikan · UMKM',
  student: 'Direkomendasikan · Mahasiswa',
  beginner: 'Direkomendasikan · Dasar',
};

export function getRecommendedTrackBadgeLabel(track: LearningTrack): string {
  return RECOMMENDED_BADGE_LABELS[track];
}

const TRACK_EXERCISE_VARIANTS: Record<
  string,
  Partial<Record<LearningTrack, TrackExerciseVariant>>
> = {
  // Week 1 - Ex 1: =C2
  'ex-w1-1': {
    office: {
      title: 'Tarik Nominal Biaya Pengadaan Kantor (=C2)',
      instruction:
        'Klik sel F2 lalu panggil nominal pengadaan ATK (C2) dengan mengetik =C2 agar laporan admin otomatis terhubung.',
      successDetail:
        'Sel F2 kini mengikuti angka nominal di C2 secara otomatis (Rp 15.000).',
      gridLabels: {
        A1: 'NIP_Req',
        B1: 'Item_Pengadaan',
        C1: 'Harga_Rp',
        D1: 'Qty',
        F1: 'Nominal_Tampil',
        A2: 'EMP-01',
        B2: 'Kertas Rim Mini',
        A3: 'EMP-02',
        B3: 'Pulpen Gel Box',
        A4: 'EMP-03',
        B4: 'Map Folder Divisi',
        A5: 'EMP-04',
        B5: 'Binder Klip Admin',
      },
    },
    umkm: {
      title: 'Tampilkan Harga Jual SKU Utama (=C2)',
      instruction:
        'Klik sel F2 lalu panggil harga jual SKU utama di sel C2 dengan mengetik =C2 agar kasir & rekap selalu sinkron.',
      successDetail:
        'Sel F2 kini terhubung langsung ke harga SKU di C2 (Rp 15.000).',
      gridLabels: {
        A1: 'SKU',
        B1: 'Nama_Produk',
        C1: 'Harga_Jual',
        D1: 'Stok',
        F1: 'Harga_Tampil',
        A2: 'SKU-01',
        B2: 'Kopi Sachet Pack',
        A3: 'SKU-02',
        B3: 'Gula Aren 500g',
        A4: 'SKU-03',
        B4: 'Bubuk Matcha 200g',
        A5: 'SKU-04',
        B5: 'Sirup Pandan Botol',
      },
    },
    student: {
      title: 'Panggil Biaya Perlengkapan Kuliah (=C2)',
      instruction:
        'Klik sel F2 lalu panggil harga print makalah di sel C2 dengan mengetik =C2 untuk rekap tugas kuliah.',
      successDetail:
        'Sel F2 kini otomatis mengambil nominal dari sel C2 (Rp 15.000).',
      gridLabels: {
        A1: 'NIM',
        B1: 'Kebutuhan_Kuliah',
        C1: 'Biaya_Rp',
        D1: 'Jumlah',
        F1: 'Biaya_Tampil',
        A2: '260101',
        B2: 'Print Makalah',
        A3: '260102',
        B3: 'Fotokopi Jurnal',
        A4: '260103',
        B4: 'Jilid Spiral',
        A5: '260104',
        B5: 'Binder Catatan',
      },
    },
    beginner: {
      title: 'Tampilkan Harga Belanja Harian (=C2)',
      instruction:
        'Klik sel F2 lalu panggil harga Beras 1 kg dari sel C2 dengan mengetik =C2 agar tidak perlu mengetik ulang angka.',
      gridLabels: {
        B1: 'Kebutuhan',
        C1: 'Pengeluaran_Rp',
        F1: 'Nominal_Tampil',
      },
    },
  },

  // Week 1 - Ex 2: =C2-D2
  'ex-w1-2': {
    office: {
      title: 'Hitung Sisa Anggaran Divisi (-)',
      instruction:
        'Klik sel F2 lalu kurangi Budget_Divisi (C2) dengan Realisasi (D2) untuk menghitung sisa anggaran kantor.',
      successDetail:
        'Sisa anggaran divisi adalah Rp 135.000 (Rp 200.000 - Rp 65.000).',
      gridLabels: {
        A1: 'Divisi',
        B1: 'Pos_Biaya',
        C1: 'Budget_Rp',
        D1: 'Realisasi',
        F1: 'Sisa_Budget',
        A2: 'HR',
        B2: 'Konsumsi Rapat',
        A3: 'Admin',
        B3: 'Pengiriman Dokumen',
      },
    },
    umkm: {
      title: 'Hitung Untung Kotor Per Transaksi (-)',
      instruction:
        'Klik sel F2 lalu kurangi Harga_Jual (C2) dengan HPP (D2) untuk mengetahui untung kotor sebelum biaya iklan.',
      successDetail:
        'Untung kotor transaksi sebesar Rp 135.000 (Rp 200.000 - Rp 65.000).',
      gridLabels: {
        A1: 'SKU',
        B1: 'Channel',
        C1: 'Harga_Jual',
        D1: 'HPP',
        F1: 'Untung_Kotor',
        A2: 'SKU-11',
        B2: 'Shopee / TikTok',
        A3: 'SKU-12',
        B3: 'Offline Store',
      },
    },
    student: {
      title: 'Hitung Sisa Uang Bulanan Mahasiswa (-)',
      instruction:
        'Klik sel F2 lalu kurangi Pemasukan (C2) dengan Pengeluaran (D2) untuk tahu sisa uang sakumu minggu ini.',
      gridLabels: {
        A1: 'NIM_Log',
        B1: 'Keperluan',
        C1: 'Uang_Saku',
        D1: 'Terpakai',
        F1: 'Sisa_Saku',
        A2: 'M-1',
        B2: 'Makan & Print Tugas',
        A3: 'M-2',
        B3: 'Bensin Kampus',
      },
    },
    beginner: {
      title: 'Hitung Sisa Pemasukan Harian (-)',
      instruction:
        'Klik sel F2 lalu kurangi Pemasukan (C2) dengan Pengeluaran Harian (D2) untuk melihat sisa uangmu.',
      gridLabels: {
        B1: 'Kebutuhan',
        C1: 'Pemasukan',
        D1: 'Pengeluaran_Harian',
        F1: 'Sisa_Uang',
      },
    },
  },

  // Week 1 - Ex 3: =C2*D2
  'ex-w1-3': {
    office: {
      title: 'Hitung Total Tagihan Vendor (*)',
      instruction:
        'Klik sel F2 lalu kalikan Harga_Unit (C2) dengan Qty (D2) untuk menghitung total tagihan pengadaan vendor.',
      successDetail: 'Total tagihan vendor terhitung Rp 45.000 (Rp 15.000 × 3 unit).',
      gridLabels: {
        A1: 'Vendor',
        B1: 'Barang_Kantor',
        C1: 'Harga_Unit',
        D1: 'Qty',
        F1: 'Total_Tagihan',
        A2: 'VND-01',
        B2: 'Kertas Label',
        A3: 'VND-02',
        B3: 'Tinta Printer',
      },
    },
    umkm: {
      title: 'Hitung Total Omzet Penjualan SKU (*)',
      instruction:
        'Klik sel F2 lalu kalikan Harga_Jual (C2) dengan Qty Terjual (D2) untuk menghitung omzet pesanan TikTok Shop.',
      successDetail: 'Total omzet pesanan adalah Rp 45.000 (Rp 15.000 × 3 pcs).',
      gridLabels: {
        A1: 'SKU',
        B1: 'Channel',
        C1: 'Harga_Jual',
        D1: 'Qty_Terjual',
        F1: 'Omzet_Rp',
        A2: 'SKU-01',
        B2: 'TikTok Shop',
        A3: 'SKU-02',
        B3: 'Shopee Mall',
      },
    },
    student: {
      title: 'Hitung Biaya Fotokopi Diktat (*)',
      instruction:
        'Klik sel F2 lalu kalikan Harga_Satuan (C2) dengan Jumlah (D2) untuk menghitung total biaya fotokopi kelompok.',
      gridLabels: {
        A1: 'No',
        B1: 'Kebutuhan_MK',
        C1: 'Harga_Satuan',
        D1: 'Jumlah',
        F1: 'Total_Biaya',
        B2: 'Modul Statistika',
        B3: 'Buku Referensi',
      },
    },
    beginner: {
      gridLabels: {
        B1: 'Kebutuhan',
        C1: 'Harga_Rp',
        D1: 'Qty',
        F1: 'Total_Belanja',
      },
    },
  },

  // Week 1 - Ex 4: =C2/D2
  'ex-w1-4': {
    office: {
      title: 'Hitung Biaya Pelatihan Per Karyawan (/)',
      instruction:
        'Klik sel F2 lalu bagi Total_Biaya (C2) dengan Jumlah_Peserta (D2) untuk menghitung biaya per karyawan.',
      successDetail:
        'Biaya pelatihan per karyawan adalah Rp 300.000 (Rp 1.200.000 ÷ 4 orang).',
      gridLabels: {
        A1: 'Divisi',
        B1: 'Program',
        C1: 'Total_Biaya',
        D1: 'Jml_Peserta',
        F1: 'Biaya_Per_Orang',
        A2: 'HR',
        B2: 'Workshop Excel',
        A3: 'Sales',
        B3: 'Cetak Katalog',
      },
    },
    umkm: {
      title: 'Hitung HPP Per Unit Produk (/)',
      instruction:
        'Klik sel F2 lalu bagi Modal_Produksi (C2) dengan Jumlah_Unit (D2) untuk mengetahui HPP per paket jualan.',
      successDetail:
        'HPP per paket adalah Rp 300.000 (Rp 1.200.000 ÷ 4 paket).',
      gridLabels: {
        A1: 'SKU',
        B1: 'Batch_Produksi',
        C1: 'Modal_Batch',
        D1: 'Jml_Paket',
        F1: 'HPP_Per_Paket',
        A2: 'PKT-01',
        B2: 'Hampers Lebaran',
        A3: 'PKT-02',
        B3: 'Bahan Baku Kue',
      },
    },
    student: {
      title: 'Bagi Rata Patungan Kost & Kelompok (/)',
      instruction:
        'Klik sel F2 lalu bagi Total_Tagihan (C2) dengan Jumlah_Anggota (D2) untuk iuran kelompok atau kost.',
      gridLabels: {
        A1: 'Kelompok',
        B1: 'Keperluan',
        C1: 'Total_Biaya',
        D1: 'Jml_Anggota',
        F1: 'Iuran_Per_Mhs',
      },
    },
    beginner: {
      gridLabels: {
        A1: 'Pos',
        B1: 'Kebutuhan',
        C1: 'Total_Tagihan',
        D1: 'Jumlah_Orang',
        F1: 'Iuran_Per_Orang',
      },
    },
  },

  // Week 1 - Ex 5: =SUM(C2:C5)
  'ex-w1-5': {
    office: {
      title: 'Jumlahkan Rekap Tunjangan Divisi (SUM)',
      instruction:
        'Klik sel F2 lalu gunakan SUM untuk menjumlahkan seluruh rincian tunjangan operasional di kolom Nominal_Rp (C2:C5).',
      successDetail: 'Total tunjangan operasional berjumlah Rp 77.000.',
      gridLabels: {
        A1: 'NIP',
        B1: 'Divisi',
        C1: 'Nominal_Rp',
        D1: 'Hari',
        F1: 'Total_Nominal',
        A2: 'E-01',
        B2: 'Admin · Kurir',
        A3: 'E-02',
        B3: 'HR · Air Galon',
        A4: 'E-03',
        B4: 'Finance · Parkir',
        A5: 'E-04',
        B5: 'Ops · Kebersihan',
      },
    },
    umkm: {
      title: 'Jumlahkan Modal HPP Harian Toko (SUM)',
      instruction:
        'Klik sel F2 lalu gunakan SUM untuk menjumlahkan seluruh biaya HPP bahan baku di kolom HPP_Rp (C2:C5).',
      successDetail: 'Total HPP harian tokomu berjumlah Rp 77.000.',
      gridLabels: {
        A1: 'SKU',
        B1: 'Komponen_HPP',
        C1: 'HPP_Rp',
        D1: 'Hari',
        F1: 'Total_HPP',
        A2: 'H-01',
        B2: 'Bahan Utama',
        A3: 'H-02',
        B3: 'Air & Gas',
        A4: 'H-03',
        B4: 'Packaging',
        A5: 'H-04',
        B5: 'Stiker Label',
      },
    },
    student: {
      title: 'Jumlahkan Pengeluaran Kuliah Mingguan (SUM)',
      instruction:
        'Klik sel F2 lalu gunakan SUM untuk menjumlahkan biaya kuliah minggu ini di kolom Biaya_Rp (C2:C5).',
      successDetail: 'Total pengeluaran kuliah minggu ini adalah Rp 77.000.',
      gridLabels: {
        A1: 'No',
        B1: 'Keperluan_Kuliah',
        C1: 'Biaya_Rp',
        D1: 'Hari',
        F1: 'Total_Mingguan',
        B2: 'Print Tugas',
        B3: 'Paket Data',
        B4: 'Fotokopi Jurnal',
        B5: 'Alat Tulis',
      },
    },
    beginner: {
      title: 'Jumlahkan Pengeluaran Harian (SUM)',
      instruction:
        'Klik sel F2 lalu gunakan SUM untuk menjumlahkan seluruh daftar pengeluaran harianmu di kolom Biaya_Rp (C2:C5).',
      gridLabels: {
        B1: 'Kebutuhan',
        C1: 'Pengeluaran_Harian',
        F1: 'Total_Pengeluaran',
      },
    },
  },

  // Week 1 - Ex 6: =AVERAGE(C2:C5)
  'ex-w1-avg': {
    office: {
      title: 'Rata-Rata Uang Makan Dinas (AVERAGE)',
      instruction:
        'Klik sel F2 lalu hitung rata-rata klaim makan harian staf di sel C2:C5 memakai rumus AVERAGE.',
      successDetail: 'Rata-rata klaim makan dinas karyawan adalah Rp 30.000.',
      gridLabels: {
        A1: 'NIP',
        B1: 'Divisi',
        C1: 'Klaim_Rp',
        D1: 'Kota',
        F1: 'Rata_Klaim',
        A2: 'E-01',
        B2: 'Operations',
        A3: 'E-02',
        B3: 'Sales',
        A4: 'E-03',
        B4: 'Admin',
        A5: 'E-04',
        B5: 'Finance',
      },
    },
    umkm: {
      title: 'Rata-Rata Biaya Packing Harian (AVERAGE)',
      instruction:
        'Klik sel F2 lalu hitung rata-rata pengeluaran packing harian toko di sel C2:C5 memakai rumus AVERAGE.',
      successDetail: 'Rata-rata biaya packing harian adalah Rp 30.000.',
      gridLabels: {
        A1: 'Hari',
        B1: 'Channel',
        C1: 'Biaya_Packing',
        D1: 'Kota',
        F1: 'Rata_Harian',
        B2: 'Shopee',
        B3: 'TikTok Shop',
        B4: 'Offline',
        B5: 'Tokopedia',
      },
    },
    student: {
      title: 'Rata-Rata Uang Makan Anak Kost (AVERAGE)',
      instruction:
        'Klik sel F2 lalu hitung rata-rata biaya makan 4 hari kuliah di sel C2:C5 memakai rumus AVERAGE.',
      gridLabels: {
        A1: 'Hari',
        B1: 'Catatan_Makan',
        C1: 'Pengeluaran',
        D1: 'Area_Kampus',
        F1: 'Rata_Rata',
      },
    },
    beginner: {
      title: 'Rata-Rata Pengeluaran Harian (AVERAGE)',
      gridLabels: {
        B1: 'Kebutuhan',
        C1: 'Pengeluaran_Harian',
        F1: 'Rata_Rata',
      },
    },
  },

  // Week 2 - Ex 1: =SUM(D2:D9)
  'ex-w2-1': {
    office: {
      title: 'Hitung Total Rekap Omzet Kantor (SUM)',
      instruction:
        'Klik sel F2 lalu tulis rumus SUM untuk menjumlahkan seluruh nilai omzet divisi penjualan di kolom Omzet (D2:D9).',
    },
    umkm: {
      title: 'Hitung Total Penjualan Semua Channel (SUM)',
      instruction:
        'Klik sel F2 lalu tulis rumus SUM untuk menjumlahkan seluruh omzet pesanan dari kolom Omzet (D2:D9).',
      gridLabels: {
        F1: 'Total_Penjualan',
      },
    },
    student: {
      title: 'Total Dana Kegiatan Himpunan (SUM)',
      instruction:
        'Klik sel F2 lalu tulis rumus SUM untuk menjumlahkan seluruh catatan pemasukan acara di kolom D2:D9.',
      gridLabels: {
        F1: 'Total_Dana',
      },
    },
    beginner: {
      title: 'Hitung Total Pemasukan & Belanja (SUM)',
      instruction:
        'Klik sel F2 lalu tulis rumus SUM untuk menjumlahkan seluruh angka pemasukan di kolom D2:D9.',
      gridLabels: {
        F1: 'Total_Semua',
      },
    },
  },

  // Week 2 - Ex 2: =AVERAGE(C2:C6)
  'ex-w2-2': {
    office: {
      title: 'Rata-Rata Skor KPI Karyawan (AVERAGE)',
      instruction:
        'Klik sel F2 lalu gunakan AVERAGE untuk menghitung rata-rata skor evaluasi karyawan di kolom Skor (C2:C6).',
      successDetail: 'Rata-rata skor evaluasi 5 karyawan adalah 82.',
      gridLabels: {
        A1: 'NIP',
        B1: 'Divisi',
        C1: 'Skor_KPI',
        D1: 'Level',
        F1: 'Rata_Skor',
        A2: 'EMP-01',
        B2: 'HR & GA',
        A3: 'EMP-02',
        B3: 'Finance',
        A4: 'EMP-03',
        B4: 'Operations',
        A5: 'EMP-04',
        B5: 'Admin',
        A6: 'EMP-05',
        B6: 'Sales',
      },
    },
    umkm: {
      title: 'Rata-Rata Penjualan Unit Per Hari (AVERAGE)',
      instruction:
        'Klik sel F2 lalu gunakan AVERAGE untuk menghitung rata-rata qty terjual dari 5 SKU di kolom C2:C6.',
      successDetail: 'Rata-rata qty terjual dari 5 SKU adalah 82 pcs.',
      gridLabels: {
        A1: 'SKU',
        B1: 'Produk_Toko',
        C1: 'Qty_Terjual',
        D1: 'Hari',
        F1: 'Rata_Qty',
        A2: 'SKU-01',
        B2: 'Kopi Literan',
        A3: 'SKU-02',
        B3: 'Matcha Latte',
        A4: 'SKU-03',
        B4: 'Croissant',
        A5: 'SKU-04',
        B5: 'Cookies Box',
        A6: 'SKU-05',
        B6: 'Cold Brew',
      },
    },
    beginner: {
      title: 'Rata-Rata Skor Latihan Harian (AVERAGE)',
      instruction:
        'Klik sel F2 lalu gunakan AVERAGE untuk menghitung rata-rata 5 angka pencatatan di kolom C2:C6.',
      gridLabels: {
        A1: 'No',
        B1: 'Catatan',
        C1: 'Angka',
        D1: 'Pekan',
        F1: 'Rata_Rata',
      },
    },
  },

  // Week 2 - Ex 4: =SUMIF(B2:B9, "Shopee", D2:D9)
  // Keep B2:B9 criteria values ("Shopee", etc.) untouched!
  'ex-w2-4': {
    office: {
      title: 'Rekap Pengeluaran Mitra "Shopee" (SUMIF)',
      instruction:
        'Klik sel F2 lalu tulis rumus SUMIF untuk menjumlahkan kolom Nominal (D2:D9) khusus transaksi vendor/channel "Shopee" (B2:B9).',
      gridLabels: {
        A1: 'No_Doc',
        B1: 'Vendor_Channel',
        C1: 'Cabang',
        D1: 'Nominal',
        F1: 'Total_Shopee',
      },
    },
    student: {
      title: 'Total Responden Sumber "Shopee" (SUMIF)',
      instruction:
        'Klik sel F2 lalu tulis rumus SUMIF untuk menjumlahkan nilai belanja (D2:D9) khusus responden pengguna "Shopee" (B2:B9).',
      gridLabels: {
        A1: 'Responden',
        B1: 'Platform',
        C1: 'Kota',
        D1: 'Nilai_Belanja',
        F1: 'Total_Shopee',
      },
    },
    beginner: {
      title: 'Jumlahkan Belanja Online "Shopee" (SUMIF)',
      instruction:
        'Klik sel F2 lalu tulis rumus SUMIF untuk menjumlahkan pengeluaran (D2:D9) khusus belanja dari "Shopee" (B2:B9).',
      gridLabels: {
        A1: 'No',
        B1: 'Aplikasi',
        C1: 'Kota',
        D1: 'Pengeluaran',
        F1: 'Total_Shopee',
      },
    },
  },

  // Week 3 - Ex 1: =IF(C2<=D2, "Restock", "Aman")
  // Keep expected text values "Restock" & "Aman" untouched!
  'ex-if': {
    office: {
      title: 'Status Inventaris ATK Kantor (IF)',
      instruction:
        'Klik sel F2 lalu tulis rumus IF untuk mengecek apakah Stok ATK (C2) <= Min_Stok (D2). Jika ya tampilkan "Restock", jika tidak "Aman".',
      gridLabels: {
        A1: 'Kode_ATK',
        B1: 'Perlengkapan_Kantor',
        C1: 'Stok_Saat_Ini',
        D1: 'Min_Stok',
        F1: 'Status_Admin',
        B2: 'Kertas A4 Rim',
        B3: 'Pulpen Hitam',
        B4: 'Toner Printer',
      },
    },
    student: {
      title: 'Cek Kecukupan Dana Bulanan (IF)',
      instruction:
        'Klik sel F2 lalu tulis rumus IF untuk mengecek apakah sisa stok/kuota (C2) <= batas aman (D2). Jika ya tampilkan "Restock", jika tidak "Aman".',
      gridLabels: {
        A1: 'Kode',
        B1: 'Kebutuhan',
        C1: 'Sisa_Stok',
        D1: 'Batas_Min',
        F1: 'Status',
        B2: 'Kertas Print',
        B3: 'Tinta Spidol',
        B4: 'Map Folder',
      },
    },
    beginner: {
      title: 'Cek Stok Kebutuhan Dapur (IF)',
      instruction:
        'Klik sel F2 lalu tulis rumus IF untuk mengecek apakah Sisa Stok (C2) <= Batas Min (D2). Jika ya tampilkan "Restock", jika tidak "Aman".',
      gridLabels: {
        A1: 'Kode',
        B1: 'Kebutuhan_Harian',
        C1: 'Sisa',
        D1: 'Batas_Min',
        F1: 'Status_Stok',
        B2: 'Beras (kg)',
        B3: 'Minyak (L)',
        B4: 'Gula (kg)',
      },
    },
  },

  // Week 3 - Ex 5: =COUNTIF(C2:C9, "Setuju")
  // Keep C2:C9 criteria values ("Setuju", etc.) untouched!
  'ex-mhs-countif': {
    office: {
      title: 'Hitung Jumlah Staf "Setuju" Survei HR (COUNTIF)',
      instruction:
        'Klik sel F2 lalu gunakan COUNTIF untuk menghitung berapa karyawan yang menjawab "Setuju" pada kolom Jawaban (C2:C9).',
      gridLabels: {
        A1: 'NIP',
        B1: 'Divisi',
        C1: 'Jawaban',
        D1: 'Lokasi',
        F1: 'Jml_Setuju',
      },
    },
    umkm: {
      title: 'Hitung Pelanggan "Setuju" Promo Baru (COUNTIF)',
      instruction:
        'Klik sel F2 lalu gunakan COUNTIF untuk menghitung berapa pelanggan yang memilih "Setuju" pada kolom Jawaban (C2:C9).',
      gridLabels: {
        A1: 'ID_Cust',
        B1: 'Channel',
        C1: 'Jawaban',
        D1: 'Kota',
        F1: 'Jml_Setuju',
      },
    },
    beginner: {
      title: 'Hitung Jawaban "Setuju" di Polling (COUNTIF)',
      instruction:
        'Klik sel F2 lalu gunakan COUNTIF untuk menghitung berapa orang yang memilih "Setuju" pada kolom Jawaban (C2:C9).',
      gridLabels: {
        A1: 'Nama_ID',
        B1: 'Grup',
        C1: 'Jawaban',
        D1: 'Kota',
        F1: 'Jml_Setuju',
      },
    },
  },

  // Month 2 Week 1 - Ex 1: =XLOOKUP(E2, A2:A6, C2:C6)
  // Keep A2:A6 SKU keys & C2:C6 prices & E2 lookup key untouched!
  'ex-xlookup': {
    office: {
      title: 'Cari Harga Pengadaan Aset (XLOOKUP)',
      instruction:
        'Klik sel F2 lalu tulis rumus XLOOKUP untuk mencari Kode_SKU di E2 ("SKU-03") pada kolom A2:A6 dan mengembalikan Harga_Satuan (C2:C6) untuk PO kantor.',
      gridLabels: {
        F1: 'Harga_PO',
      },
    },
    student: {
      title: 'Cari Harga Peralatan Kuliah (XLOOKUP)',
      instruction:
        'Klik sel F2 lalu tulis rumus XLOOKUP untuk mencari Kode_SKU di E2 ("SKU-03") pada kolom A2:A6 dan mengembalikan Harga_Satuan (C2:C6) untuk daftar alat.',
      gridLabels: {
        F1: 'Harga_Alat',
      },
    },
    beginner: {
      title: 'Cari Harga Barang Tanpa Scroll (XLOOKUP)',
      instruction:
        'Klik sel F2 lalu tulis rumus XLOOKUP untuk mencari Kode_SKU di E2 ("SKU-03") pada kolom A2:A6 dan mengembalikan Harga_Satuan (C2:C6).',
      gridLabels: {
        F1: 'Harga_Dicari',
      },
    },
  },
};

export function getExerciseForTrack(
  exercise: PracticeExercise,
  track: LearningTrack | null
): PracticeExercise {
  if (!track) return exercise;
  const variant = TRACK_EXERCISE_VARIANTS[exercise.id]?.[track];
  if (!variant) return exercise;

  let nextGrid: Record<string, GridCell> = exercise.grid;
  if (variant.gridLabels) {
    nextGrid = { ...exercise.grid };
    for (const [cellRef, label] of Object.entries(variant.gridLabels)) {
      const existing = nextGrid[cellRef];
      if (existing) {
        nextGrid[cellRef] = {
          ...existing,
          raw: label,
          display: existing.display !== undefined ? label : undefined,
        };
      }
    }
  }

  return {
    ...exercise,
    title: variant.title ?? exercise.title,
    instruction: variant.instruction ?? exercise.instruction,
    successDetail: variant.successDetail ?? exercise.successDetail,
    grid: nextGrid,
  };
}
