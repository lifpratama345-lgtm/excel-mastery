import {
  CurriculumModule,
  FormulaCardItem,
  GridCell,
  MiniProjectBadge,
  PracticeExercise,
} from '../types/excel';

export const CORE_FIVE_EXERCISE_IDS = [
  'ex-w2-1', // SUM
  'ex-if', // IF
  'ex-trim', // TRIM
  'ex-w2-4', // SUMIF
  'ex-xlookup', // XLOOKUP
] as const;

export const CURRICULUM_MODULES: CurriculumModule[] = [
  // Month 1: Dasar
  {
    id: 'm1-w1',
    monthId: 'month-1',
    weekLabel: 'Week 1',
    title: 'Navigasi Sel & Format Data',
    description:
      'Shortcut keyboard, format mata uang Rupiah, tanggal, dan struktur tabel bersih.',
    totalLessons: 6,
    baseCompletedLessons: 6,
    status: 'completed',
    exerciseIds: ['ex-w1-1'],
  },
  {
    id: 'm1-w2',
    monthId: 'month-1',
    weekLabel: 'Week 2',
    title: 'Fungsi Dasar & Agregasi',
    description:
      'Kuasai SUM, AVERAGE, COUNT, SUMIF, dan referensi sel absolut ($A$1).',
    totalLessons: 6,
    baseCompletedLessons: 4,
    status: 'in_progress',
    exerciseIds: ['ex-w2-1', 'ex-w2-4'],
  },
  {
    id: 'm1-w3',
    monthId: 'month-1',
    weekLabel: 'Week 3',
    title: 'Logika IF & Kondisi Ganda',
    description:
      'Otomatisasi keputusan bisnis dengan IF, IFS, AND, OR, dan IFERROR.',
    totalLessons: 5,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: ['ex-if', 'ex-iferror'],
  },
  {
    id: 'm1-w4',
    monthId: 'month-1',
    weekLabel: 'Week 4',
    title: 'Data Cleaning & Teks',
    description:
      'Rapikan data berantakan memakai TRIM, PROPER, LEFT, RIGHT, dan TEXTSPLIT.',
    totalLessons: 6,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: ['ex-trim', 'ex-textjoin'],
  },

  // Month 2: Mahir
  {
    id: 'm2-w1',
    monthId: 'month-2',
    weekLabel: 'Week 1',
    title: 'VLOOKUP & XLOOKUP Modern',
    description:
      'Gabungkan tabel transaksi dan master produk tanpa error #N/A.',
    totalLessons: 6,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: ['ex-xlookup'],
  },
  {
    id: 'm2-w2',
    monthId: 'month-2',
    weekLabel: 'Week 2',
    title: 'INDEX MATCH & Lookup Ganda',
    description:
      'Pencarian dua arah fleksibel untuk matriks harga dan komisi.',
    totalLessons: 5,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: ['ex-indexmatch'],
  },
  {
    id: 'm2-w3',
    monthId: 'month-2',
    weekLabel: 'Week 3',
    title: 'PivotTable & Slicer Interaktif',
    description:
      'Ringkas puluhan ribu baris data penjualan dalam hitungan detik.',
    totalLessons: 6,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: [],
  },
  {
    id: 'm2-w4',
    monthId: 'month-2',
    weekLabel: 'Week 4',
    title: 'Conditional Formatting Pro',
    description:
      'Visualisasi anomali stok, KPI merah-hijau, dan data bar otomatis.',
    totalLessons: 5,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: [],
  },

  // Month 3: Expert
  {
    id: 'm3-w1',
    monthId: 'month-3',
    weekLabel: 'Week 1',
    title: 'Dynamic Arrays & FILTER',
    description:
      'Bangun laporan dinamis dengan FILTER, SORT, UNIQUE, dan SEQUENCE.',
    totalLessons: 6,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: ['ex-filter'],
  },
  {
    id: 'm3-w2',
    monthId: 'month-3',
    weekLabel: 'Week 2',
    title: 'Power Query ETL Workflow',
    description:
      'Gabungkan puluhan file CSV bulanan otomatis tanpa copy-paste manual.',
    totalLessons: 5,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: [],
  },
  {
    id: 'm3-w3',
    monthId: 'month-3',
    weekLabel: 'Week 3',
    title: 'Financial Modeling & What-If',
    description:
      'Proyeksi arus kas, Goal Seek, dan analisis sensitivitas bisnis.',
    totalLessons: 5,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: [],
  },
  {
    id: 'm3-w4',
    monthId: 'month-3',
    weekLabel: 'Week 4',
    title: 'Capstone: Executive Dashboard',
    description:
      'Proyek akhir merancang dashboard KPI interaktif siap presentasi.',
    totalLessons: 4,
    baseCompletedLessons: 0,
    status: 'locked',
    exerciseIds: [],
  },
];

export const FORMULA_LIBRARY: FormulaCardItem[] = [
  {
    id: 'xlookup',
    name: 'XLOOKUP',
    category: 'Lookup',
    description:
      'Mencari nilai pada suatu rentang atau array lalu mengembalikan hasil yang sesuai dari kolom mana saja.',
    syntax: '=XLOOKUP(lookup, array, return, [if_not_found])',
    exerciseId: 'ex-xlookup',
  },
  {
    id: 'sumifs',
    name: 'SUMIFS',
    category: 'Dasar',
    description:
      'Menjumlahkan nilai sel secara otomatis berdasarkan satu atau lebih kriteria kondisi tertentu.',
    syntax: '=SUMIFS(sum_range, criteria_range1, criteria1)',
    exerciseId: 'ex-sumifs',
  },
  {
    id: 'iferror',
    name: 'IFERROR',
    category: 'Logika',
    description:
      'Menangkap pesan error (#N/A, #DIV/0!) dan menggantinya dengan nilai atau teks yang lebih rapi.',
    syntax: '=IFERROR(value, value_if_error)',
    exerciseId: 'ex-iferror',
  },
  {
    id: 'filter',
    name: 'FILTER',
    category: 'Dynamic Arrays',
    description:
      'Menyaring baris data secara dinamis sesuai kondisi tanpa perlu menyentuh tombol filter manual.',
    syntax: '=FILTER(array, include, [if_empty])',
    exerciseId: 'ex-filter',
  },
  {
    id: 'textjoin',
    name: 'TEXTJOIN',
    category: 'Teks',
    description:
      'Menggabungkan teks dari beberapa sel sekaligus dengan pemisah khusus dan melewati sel kosong.',
    syntax: '=TEXTJOIN(delimiter, ignore_empty, text1)',
    exerciseId: 'ex-textjoin',
  },
  {
    id: 'index-match',
    name: 'INDEX MATCH',
    category: 'Lookup',
    description:
      'Kombinasi klasik dua arah untuk mencari posisi baris dan kolom secara fleksibel di semua versi Excel.',
    syntax: '=INDEX(array, MATCH(lookup_val, col, 0))',
    exerciseId: 'ex-indexmatch',
  },
];

const SALES_GRID_BASE: Record<string, GridCell> = {
  A1: { raw: 'ID_Order', isHeader: true },
  B1: { raw: 'Kota', isHeader: true },
  C1: { raw: 'Kategori', isHeader: true },
  D1: { raw: 'Omzet', isHeader: true },
  E1: { raw: '', isHeader: true },
  F1: { raw: 'Total_Jakarta', isHeader: true },

  A2: { raw: 'TRX-101' },
  B2: { raw: 'Jakarta' },
  C2: { raw: 'Laptop' },
  D2: { raw: '12500000', display: '12.500.000', align: 'right' },

  A3: { raw: 'TRX-102' },
  B3: { raw: 'Bandung' },
  C3: { raw: 'Monitor' },
  D3: { raw: '4200000', display: '4.200.000', align: 'right' },

  A4: { raw: 'TRX-103' },
  B4: { raw: 'Jakarta' },
  C4: { raw: 'Monitor' },
  D4: { raw: '6000000', display: '6.000.000', align: 'right' },

  A5: { raw: 'TRX-104' },
  B5: { raw: 'Surabaya' },
  C5: { raw: 'Aksesoris' },
  D5: { raw: '1850000', display: '1.850.000', align: 'right' },

  A6: { raw: 'TRX-105' },
  B6: { raw: 'Jakarta' },
  C6: { raw: 'Aksesoris' },
  D6: { raw: '2500000', display: '2.500.000', align: 'right' },

  A7: { raw: 'TRX-106' },
  B7: { raw: 'Medan' },
  C7: { raw: 'Laptop' },
  D7: { raw: '9400000', display: '9.400.000', align: 'right' },

  A8: { raw: 'TRX-107' },
  B8: { raw: 'Jakarta' },
  C8: { raw: 'Laptop' },
  D8: { raw: '7500000', display: '7.500.000', align: 'right' },

  A9: { raw: 'TRX-108' },
  B9: { raw: 'Bandung' },
  C9: { raw: 'Aksesoris' },
  D9: { raw: '1200000', display: '1.200.000', align: 'right' },
};

function makeSalesGrid(
  f1Label: string,
  f2InitialDisplay: string,
  f2InitialRaw: string,
  extraCells?: Record<string, GridCell>
): Record<string, GridCell> {
  return {
    ...SALES_GRID_BASE,
    F1: { raw: f1Label, isHeader: true },
    F2: {
      raw: f2InitialRaw,
      display: f2InitialDisplay,
      align: 'right',
      isFormulaTarget: true,
    },
    ...extraCells,
  };
}

const PRODUCT_CATALOG_GRID: Record<string, GridCell> = {
  A1: { raw: 'Kode_SKU', isHeader: true },
  B1: { raw: 'Nama_Produk', isHeader: true },
  C1: { raw: 'Harga_Satuan', isHeader: true },
  D1: { raw: 'Stok', isHeader: true },
  E1: { raw: 'Cari_SKU', isHeader: true },
  F1: { raw: 'Hasil_Harga', isHeader: true },

  A2: { raw: 'SKU-01' },
  B2: { raw: 'ThinkPad X1' },
  C2: { raw: '18500000', display: '18.500.000', align: 'right' },
  D2: { raw: '14', align: 'right' },
  E2: { raw: 'SKU-03' },
  F2: { raw: '', display: '', align: 'right', isFormulaTarget: true },

  A3: { raw: 'SKU-02' },
  B3: { raw: 'Monitor LG 27"' },
  C3: { raw: '4300000', display: '4.300.000', align: 'right' },
  D3: { raw: '22', align: 'right' },

  A4: { raw: 'SKU-03' },
  B4: { raw: 'Keychron K2' },
  C4: { raw: '1450000', display: '1.450.000', align: 'right' },
  D4: { raw: '38', align: 'right' },

  A5: { raw: 'SKU-04' },
  B5: { raw: 'Logitech MX 3S' },
  C5: { raw: '1650000', display: '1.650.000', align: 'right' },
  D5: { raw: '45', align: 'right' },

  A6: { raw: 'SKU-05' },
  B6: { raw: 'USB-C Hub Pro' },
  C6: { raw: '650000', display: '650.000', align: 'right' },
  D6: { raw: '60', align: 'right' },
};

const TRIM_CLEANING_GRID: Record<string, GridCell> = {
  A1: { raw: 'ID_Klien', isHeader: true },
  B1: { raw: 'Nama_Kotor', isHeader: true },
  C1: { raw: 'Kota', isHeader: true },
  D1: { raw: 'Segmen', isHeader: true },
  E1: { raw: '', isHeader: true },
  F1: { raw: 'Nama_Bersih', isHeader: true },

  A2: { raw: 'CL-01' },
  B2: { raw: '  PT   Maju   Jaya  ', display: '  PT   Maju   Jaya  ' },
  C2: { raw: 'Jakarta' },
  D2: { raw: 'Enterprise' },
  F2: { raw: '', display: '', align: 'left', isFormulaTarget: true },

  A3: { raw: 'CL-02' },
  B3: { raw: ' CV  Sentosa  Abadi ', display: ' CV  Sentosa  Abadi ' },
  C3: { raw: 'Bandung' },
  D3: { raw: 'SMB' },

  A4: { raw: 'CL-03' },
  B4: { raw: '  Toko   Sinar   Mas', display: '  Toko   Sinar   Mas' },
  C4: { raw: 'Surabaya' },
  D4: { raw: 'Retail' },

  A5: { raw: 'CL-04' },
  B5: { raw: 'PT  Nusantara   Logistik ', display: 'PT  Nusantara   Logistik ' },
  C5: { raw: 'Medan' },
  D5: { raw: 'Enterprise' },
};

export const PRACTICE_EXERCISES: Record<string, PracticeExercise> = {
  // 1 / 5: SUM
  'ex-w2-1': {
    id: 'ex-w2-1',
    moduleId: 'm1-w2',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Week 2',
    lessonLabel: 'Latihan 1 • SUM',
    lessonIndex: 1,
    totalInSet: 5,
    title: 'Hitung Total Seluruh Omzet Transaksi',
    instruction:
      'Klik sel F2 lalu tulis rumus SUM untuk menjumlahkan seluruh kolom Omzet (D2:D9).',
    highlightTokens: ['F2', 'SUM', 'D2:D9'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Rp 45.150.000',
    expectedNumericValue: 45150000,
    hintExplanation: 'Format SUM untuk menjumlahkan rentang sel angka:',
    hintFormula: '=SUM(D2:D9)',
    initialFormula: '=SUM(D2:D9)',
    defaultSolved: false,
    successTitle: 'Mantap! Rumus SUM Anda benar (+50 XP)',
    successDetail: 'Seluruh 8 transaksi omzet berjumlah Rp 45.150.000.',
    errorDetail: 'Gunakan =SUM(D2:D9) untuk menjumlahkan kolom D dari baris 2 hingga 9.',
    xpReward: 50,
    formatAsNumber: true,
    grid: makeSalesGrid('Total_Omzet', '', ''),
    nextExerciseId: 'ex-if',
  },

  // 2 / 5: IF
  'ex-if': {
    id: 'ex-if',
    moduleId: 'm1-w3',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Week 3',
    lessonLabel: 'Latihan 2 • IF',
    lessonIndex: 2,
    totalInSet: 5,
    title: 'Klasifikasi Status Target Transaksi',
    instruction:
      'Klik sel F2 lalu tulis rumus IF untuk mengecek apakah Omzet di D2 >= 10000000. Jika ya tampilkan "Target", jika tidak tampilkan "Standar".',
    highlightTokens: ['F2', 'IF', 'D2'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Target',
    expectedTextValue: 'Target',
    hintExplanation: 'Format IF(kondisi, nilai_jika_benar, nilai_jika_salah):',
    hintFormula: '=IF(D2>=10000000, "Target", "Standar")',
    initialFormula: '=IF(D2>=10000000, "Target", "Standar")',
    defaultSolved: false,
    successTitle: 'Tepat sekali! Logika IF Anda benar (+60 XP)',
    successDetail: 'Karena omzet TRX-101 adalah Rp 12.500.000 (>= 10 juta), statusnya "Target".',
    errorDetail:
      'Pastikan format =IF(D2>=10000000, "Target", "Standar") memakai tanda kutip pada teks.',
    xpReward: 60,
    formatAsNumber: false,
    grid: makeSalesGrid('Status_Target', '', '', {
      F2: { raw: '', display: '', align: 'left', isFormulaTarget: true },
    }),
    prevExerciseId: 'ex-w2-1',
    nextExerciseId: 'ex-trim',
  },

  // 3 / 5: TRIM
  'ex-trim': {
    id: 'ex-trim',
    moduleId: 'm1-w4',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Week 4',
    lessonLabel: 'Latihan 3 • TRIM',
    lessonIndex: 3,
    totalInSet: 5,
    title: 'Rapikan Spasi Berlebih Nama Klien',
    instruction:
      'Klik sel F2 lalu gunakan fungsi TRIM pada sel B2 ("  PT   Maju   Jaya  ") untuk menghapus spasi berlebih secara otomatis.',
    highlightTokens: ['F2', 'TRIM', 'B2'],
    targetCell: 'F2',
    expectedOutputDisplay: 'PT Maju Jaya',
    expectedTextValue: 'PT Maju Jaya',
    hintExplanation: 'Format fungsi TRIM untuk membersihkan spasi ganda:',
    hintFormula: '=TRIM(B2)',
    initialFormula: '=TRIM(B2)',
    defaultSolved: false,
    successTitle: 'Rapi sekali! Fungsi TRIM Anda benar (+50 XP)',
    successDetail: 'Teks kotor berhasil dibersihkan menjadi "PT Maju Jaya".',
    errorDetail: 'Gunakan rumus =TRIM(B2) untuk merapikan teks di sel B2.',
    xpReward: 50,
    formatAsNumber: false,
    grid: TRIM_CLEANING_GRID,
    prevExerciseId: 'ex-if',
    nextExerciseId: 'ex-w2-4',
  },

  // 4 / 5: SUMIF (Default Stitch Screen)
  'ex-w2-4': {
    id: 'ex-w2-4',
    moduleId: 'm1-w2',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Week 2',
    lessonLabel: 'Latihan 4 • SUMIF',
    lessonIndex: 4,
    totalInSet: 5,
    title: 'Hitung Total Omzet Cabang Jakarta',
    instruction:
      'Klik sel F2 lalu tulis rumus SUMIF untuk menjumlahkan kolom Omzet (D2:D9) khusus transaksi dari kota "Jakarta" (kolom B2:B9).',
    highlightTokens: ['F2', 'SUMIF'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Rp 28.500.000',
    expectedNumericValue: 28500000,
    hintExplanation:
      'Format SUMIF: =SUMIF(range_kriteria, kriteria, range_jumlah)',
    hintFormula: '=SUMIF(B2:B9, "Jakarta", D2:D9)',
    initialFormula: '=SUMIF(B2:B9, "Jakarta", D2:D9)',
    defaultSolved: true,
    successTitle: 'Tepat sekali! Rumus SUMIF Anda benar (+50 XP)',
    successDetail:
      'Total omzet cabang Jakarta terhitung Rp 28.500.000 dari 4 transaksi.',
    errorDetail:
      'Pastikan memakai =SUMIF(B2:B9, "Jakarta", D2:D9) dengan tanda kutip pada teks kriteria.',
    xpReward: 50,
    formatAsNumber: true,
    grid: makeSalesGrid(
      'Total_Jakarta',
      '28.500.000',
      '=SUMIF(B2:B9, "Jakarta", D2:D9)'
    ),
    prevExerciseId: 'ex-trim',
    nextExerciseId: 'ex-xlookup',
  },

  // 5 / 5: XLOOKUP
  'ex-xlookup': {
    id: 'ex-xlookup',
    moduleId: 'm2-w1',
    monthLabel: 'Month 2: Mahir',
    weekLabel: 'Week 1',
    lessonLabel: 'Latihan 5 • XLOOKUP',
    lessonIndex: 5,
    totalInSet: 5,
    title: 'Cari Harga Produk dengan XLOOKUP',
    instruction:
      'Klik sel F2 lalu tulis rumus XLOOKUP untuk mencari Kode_SKU di E2 ("SKU-03") pada kolom A2:A6 dan mengembalikan Harga_Satuan (C2:C6).',
    highlightTokens: ['F2', 'XLOOKUP', 'E2'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Rp 1.450.000',
    expectedNumericValue: 1450000,
    hintExplanation: 'Format XLOOKUP(lookup, lookup_array, return_array):',
    hintFormula: '=XLOOKUP(E2, A2:A6, C2:C6)',
    initialFormula: '=XLOOKUP(E2, A2:A6, C2:C6)',
    defaultSolved: false,
    successTitle: 'Luar biasa! XLOOKUP berhasil menemukan harga (+70 XP)',
    successDetail: 'Harga satuan Keychron K2 (SKU-03) adalah Rp 1.450.000.',
    errorDetail: 'Gunakan =XLOOKUP(E2, A2:A6, C2:C6) untuk mencocokkan SKU di sel E2.',
    xpReward: 70,
    formatAsNumber: true,
    grid: PRODUCT_CATALOG_GRID,
    prevExerciseId: 'ex-w2-4',
  },

  // Additional Week 1 & Formula Library Playground Exercises
  'ex-w1-1': {
    id: 'ex-w1-1',
    moduleId: 'm1-w1',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Week 1',
    lessonLabel: 'Review • Perkalian',
    lessonIndex: 1,
    totalInSet: 1,
    title: 'Hitung Subtotal Penjualan Unit',
    instruction:
      'Klik sel F2 lalu kalikan Harga Satuan (C2) dengan Jumlah Unit (D2) untuk menghitung total nilai baris pertama.',
    highlightTokens: ['F2', 'C2', 'D2'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Rp 37.000.000',
    expectedNumericValue: 37000000,
    hintExplanation: 'Gunakan operator perkalian (*) antar sel:',
    hintFormula: '=C2*D2',
    initialFormula: '=C2*D2',
    defaultSolved: true,
    successTitle: 'Tepat sekali! Perkalian referensi sel benar (+40 XP)',
    successDetail: 'Subtotal unit terhitung Rp 37.000.000 (2 × Rp 18.500.000).',
    errorDetail: 'Pastikan mengalikan sel harga C2 dengan jumlah unit D2 (=C2*D2).',
    xpReward: 40,
    formatAsNumber: true,
    grid: {
      A1: { raw: 'SKU', isHeader: true },
      B1: { raw: 'Produk', isHeader: true },
      C1: { raw: 'Harga', isHeader: true },
      D1: { raw: 'Qty', isHeader: true },
      E1: { raw: '', isHeader: true },
      F1: { raw: 'Subtotal', isHeader: true },
      A2: { raw: 'SKU-01' },
      B2: { raw: 'Laptop Pro' },
      C2: { raw: '18500000', display: '18.500.000', align: 'right' },
      D2: { raw: '2', align: 'right' },
      F2: { raw: '=C2*D2', display: '37.000.000', align: 'right', isFormulaTarget: true },
      A3: { raw: 'SKU-02' },
      B3: { raw: 'Monitor 4K' },
      C3: { raw: '4500000', display: '4.500.000', align: 'right' },
      D3: { raw: '4', align: 'right' },
    },
    nextExerciseId: 'ex-w2-1',
  },

  'ex-sumifs': {
    id: 'ex-sumifs',
    moduleId: 'm1-w2',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Playground',
    lessonLabel: 'SUMIFS',
    lessonIndex: 1,
    totalInSet: 5,
    title: 'Total Omzet Laptop di Cabang Jakarta',
    instruction:
      'Klik sel F2 lalu tulis rumus SUMIFS untuk menjumlahkan Omzet (D2:D9) dengan 2 syarat: Kota (B2:B9) = "Jakarta" DAN Kategori (C2:C9) = "Laptop".',
    highlightTokens: ['F2', 'SUMIFS', 'D2:D9'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Rp 20.000.000',
    expectedNumericValue: 20000000,
    hintExplanation: 'Format SUMIFS(sum_range, crit_range1, crit1, crit_range2, crit2):',
    hintFormula: '=SUMIFS(D2:D9, B2:B9, "Jakarta", C2:C9, "Laptop")',
    initialFormula: '=SUMIFS(D2:D9, B2:B9, "Jakarta", C2:C9, "Laptop")',
    defaultSolved: false,
    successTitle: 'Tepat! Agregasi multi-kriteria SUMIFS berhasil (+70 XP)',
    successDetail: 'Total penjualan Laptop cabang Jakarta mencapai Rp 20.000.000.',
    errorDetail: 'Pastikan sum_range (D2:D9) diletakkan di argumen pertama SUMIFS.',
    xpReward: 70,
    formatAsNumber: true,
    grid: makeSalesGrid('Laptop_JKT', '', ''),
    prevExerciseId: 'ex-xlookup',
    nextExerciseId: 'ex-iferror',
  },

  'ex-iferror': {
    id: 'ex-iferror',
    moduleId: 'm1-w3',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Playground',
    lessonLabel: 'IFERROR',
    lessonIndex: 2,
    totalInSet: 5,
    title: 'Tangani Error #N/A dengan IFERROR',
    instruction:
      'Klik sel F2 lalu bungkus pencarian VLOOKUP("SKU-99", A2:C6, 3, FALSE) dengan IFERROR agar menampilkan teks "Tidak Ada" saat SKU tidak ditemukan.',
    highlightTokens: ['F2', 'IFERROR', '"Tidak Ada"'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Tidak Ada',
    expectedTextValue: 'Tidak Ada',
    hintExplanation: 'Format IFERROR(rumus_utama, nilai_pengganti):',
    hintFormula: '=IFERROR(VLOOKUP("SKU-99", A2:C6, 3, FALSE), "Tidak Ada")',
    initialFormula: '=IFERROR(VLOOKUP("SKU-99", A2:C6, 3, FALSE), "Tidak Ada")',
    defaultSolved: false,
    successTitle: 'Rapi sekali! Error #N/A berhasil ditangani (+60 XP)',
    successDetail: 'Laporan bebas dari kode error berkat fallback "Tidak Ada".',
    errorDetail: 'Bungkus VLOOKUP dengan =IFERROR(..., "Tidak Ada").',
    xpReward: 60,
    grid: {
      ...PRODUCT_CATALOG_GRID,
      E2: { raw: 'SKU-99' },
      F1: { raw: 'Status_Cari', isHeader: true },
    },
    prevExerciseId: 'ex-sumifs',
    nextExerciseId: 'ex-filter',
  },

  'ex-filter': {
    id: 'ex-filter',
    moduleId: 'm3-w1',
    monthLabel: 'Month 3: Expert',
    weekLabel: 'Playground',
    lessonLabel: 'FILTER',
    lessonIndex: 3,
    totalInSet: 5,
    title: 'Saring Transaksi Besar dengan FILTER',
    instruction:
      'Klik sel F2 lalu gunakan fungsi FILTER pada rentang A2:D9 untuk menyaring semua transaksi yang memiliki Omzet (D2:D9) lebih besar dari 5000000.',
    highlightTokens: ['F2', 'FILTER', 'D2:D9>5000000'],
    targetCell: 'F2',
    expectedOutputDisplay: '4 baris (TRX-101, TRX-103, TRX-106, TRX-107)',
    expectedTextValue: '4 baris (TRX-101, TRX-103, TRX-106, TRX-107)',
    hintExplanation: 'Format FILTER(array, kondisi_include):',
    hintFormula: '=FILTER(A2:D9, D2:D9>5000000)',
    initialFormula: '=FILTER(A2:D9, D2:D9>5000000)',
    defaultSolved: false,
    successTitle: 'Brilian! Dynamic array FILTER bekerja sempurna (+80 XP)',
    successDetail: '4 transaksi bernilai di atas Rp 5.000.000 tersaring otomatis.',
    errorDetail: 'Gunakan =FILTER(A2:D9, D2:D9>5000000).',
    xpReward: 80,
    grid: makeSalesGrid('Filter_Top', '', ''),
    prevExerciseId: 'ex-iferror',
    nextExerciseId: 'ex-textjoin',
  },

  'ex-textjoin': {
    id: 'ex-textjoin',
    moduleId: 'm1-w4',
    monthLabel: 'Month 1: Dasar',
    weekLabel: 'Playground',
    lessonLabel: 'TEXTJOIN',
    lessonIndex: 4,
    totalInSet: 5,
    title: 'Gabungkan Nama Kota Cabang dengan TEXTJOIN',
    instruction:
      'Klik sel F2 lalu gunakan TEXTJOIN dengan pemisah ", " dan ignore_empty = TRUE untuk menggabungkan daftar kota di B2:B5.',
    highlightTokens: ['F2', 'TEXTJOIN', 'B2:B5'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Jakarta, Bandung, Jakarta, Surabaya',
    expectedTextValue: 'Jakarta, Bandung, Jakarta, Surabaya',
    hintExplanation: 'Format TEXTJOIN(delimiter, ignore_empty, range):',
    hintFormula: '=TEXTJOIN(", ", TRUE, B2:B5)',
    initialFormula: '=TEXTJOIN(", ", TRUE, B2:B5)',
    defaultSolved: false,
    successTitle: 'Sempurna! Teks tergabung rapi dengan TEXTJOIN (+55 XP)',
    successDetail: 'Daftar kota digabung menjadi "Jakarta, Bandung, Jakarta, Surabaya".',
    errorDetail: 'Gunakan =TEXTJOIN(", ", TRUE, B2:B5).',
    xpReward: 55,
    grid: makeSalesGrid('Gabung_Kota', '', ''),
    prevExerciseId: 'ex-filter',
    nextExerciseId: 'ex-indexmatch',
  },

  'ex-indexmatch': {
    id: 'ex-indexmatch',
    moduleId: 'm2-w2',
    monthLabel: 'Month 2: Mahir',
    weekLabel: 'Playground',
    lessonLabel: 'INDEX MATCH',
    lessonIndex: 5,
    totalInSet: 5,
    title: 'Lookup Dua Arah dengan INDEX MATCH',
    instruction:
      'Klik sel F2 lalu kombinasikan INDEX(D2:D9, ...) dan MATCH("TRX-105", A2:A9, 0) untuk mengambil nilai omzet transaksi TRX-105.',
    highlightTokens: ['F2', 'INDEX', 'MATCH'],
    targetCell: 'F2',
    expectedOutputDisplay: 'Rp 2.500.000',
    expectedNumericValue: 2500000,
    hintExplanation: 'Format kombinasi klasik INDEX & MATCH:',
    hintFormula: '=INDEX(D2:D9, MATCH("TRX-105", A2:A9, 0))',
    initialFormula: '=INDEX(D2:D9, MATCH("TRX-105", A2:A9, 0))',
    defaultSolved: false,
    successTitle: 'Keren! Kombinasi INDEX MATCH berhasil (+75 XP)',
    successDetail: 'Omzet untuk ID_Order TRX-105 terambil sebesar Rp 2.500.000.',
    errorDetail: 'Pastikan struktur rumus =INDEX(D2:D9, MATCH("TRX-105", A2:A9, 0)).',
    xpReward: 75,
    formatAsNumber: true,
    grid: makeSalesGrid('Omzet_TRX105', '', ''),
    prevExerciseId: 'ex-textjoin',
  },
};

export const MINI_PROJECT_BADGES: MiniProjectBadge[] = [
  {
    id: 'sales-report-automation',
    title: 'Sales Report Automation',
    description:
      'Rekap omzet regional otomatis memakai SUMIF & format mata uang.',
    icon: 'award',
    unlocked: true,
    filename: 'Sales_Report_Automation_ExcelMastery.xls',
    sheetTitle: 'Sales Report',
    columns: ['ID_Order', 'Kota', 'Kategori', 'Omzet', 'Total_Jakarta'],
    rows: [
      ['TRX-101', 'Jakarta', 'Laptop', 12500000, '=SUMIF(B2:B9,"Jakarta",D2:D9)'],
      ['TRX-102', 'Bandung', 'Monitor', 4200000, ''],
      ['TRX-103', 'Jakarta', 'Monitor', 6000000, ''],
      ['TRX-104', 'Surabaya', 'Aksesoris', 1850000, ''],
      ['TRX-105', 'Jakarta', 'Aksesoris', 2500000, ''],
      ['TRX-106', 'Medan', 'Laptop', 9400000, ''],
      ['TRX-107', 'Jakarta', 'Laptop', 7500000, ''],
      ['TRX-108', 'Bandung', 'Aksesoris', 1200000, ''],
    ],
  },
  {
    id: 'hr-attendance-tracker',
    title: 'HR Attendance Tracker',
    description:
      'Rekap absensi karyawan bulanan dengan COUNTIF dan validasi tanggal.',
    icon: 'fact_check',
    unlocked: true,
    filename: 'HR_Attendance_Tracker_ExcelMastery.xls',
    sheetTitle: 'HR Attendance',
    columns: ['NIK', 'Nama_Karyawan', 'Divisi', 'Status_Hadir', 'Total_Hadir'],
    rows: [
      ['EMP-01', 'Nadia Putri', 'Finance', 'Hadir', '=COUNTIF(D2:D7,"Hadir")'],
      ['EMP-02', 'Rizky Pratama', 'Operations', 'Hadir', ''],
      ['EMP-03', 'Siti Rahma', 'Finance', 'Izin', ''],
      ['EMP-04', 'Budi Santoso', 'Sales', 'Hadir', ''],
      ['EMP-05', 'Ayu Lestari', 'HR', 'Hadir', ''],
      ['EMP-06', 'Dimas Wijaya', 'Operations', 'Cuti', ''],
    ],
  },
];
