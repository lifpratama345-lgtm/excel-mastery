import type { Workbook, Worksheet, Borders, Fill, Font, Alignment } from 'exceljs';

// =========================================================================
// Shared Emerald Branding Palette & Style Helpers
// =========================================================================
const COLOR = {
  emeraldPrimary: 'FF059669',
  emeraldDeep: 'FF064E3B',
  emeraldForest: 'FF065F46',
  mintSoft: 'FFECFDF5',
  mintTint: 'FFD1FAE5',
  zebra: 'FFF8FAFC',
  white: 'FFFFFFFF',
  border: 'FFCBD5E1',
  textDark: 'FF0F172A',
  textMuted: 'FF475569',
  amberBg: 'FFFEF3C7',
  amberText: 'FF92400E',
  redBg: 'FFFEE2E2',
  redText: 'FF991B1B',
  greenBg: 'FFDCFCE7',
  greenText: 'FF166534',
} as const;

const FMT_RP = '"Rp "#,##0';
const FMT_DATE = 'dd-mmm-yyyy';
const FMT_PCT = '0.0%';
const FMT_INT = '#,##0';

const THIN_BORDER: Partial<Borders> = {
  top: { style: 'thin', color: { argb: COLOR.border } },
  left: { style: 'thin', color: { argb: COLOR.border } },
  bottom: { style: 'thin', color: { argb: COLOR.border } },
  right: { style: 'thin', color: { argb: COLOR.border } },
};

const HEADER_BORDER: Partial<Borders> = {
  top: { style: 'thin', color: { argb: COLOR.emeraldDeep } },
  left: { style: 'thin', color: { argb: COLOR.emeraldDeep } },
  bottom: { style: 'medium', color: { argb: COLOR.emeraldPrimary } },
  right: { style: 'thin', color: { argb: COLOR.emeraldDeep } },
};

const TOTAL_BORDER: Partial<Borders> = {
  top: { style: 'thin', color: { argb: COLOR.emeraldPrimary } },
  left: { style: 'thin', color: { argb: COLOR.border } },
  bottom: { style: 'double', color: { argb: COLOR.emeraldDeep } },
  right: { style: 'thin', color: { argb: COLOR.border } },
};

function solidFill(argb: string): Fill {
  return { type: 'pattern', pattern: 'solid', fgColor: { argb } };
}

function makeFont(opts: {
  size?: number;
  bold?: boolean;
  italic?: boolean;
  color?: string;
}): Partial<Font> {
  return {
    name: 'Calibri',
    size: opts.size ?? 10.5,
    bold: opts.bold ?? false,
    italic: opts.italic ?? false,
    color: { argb: opts.color ?? COLOR.textDark },
  };
}

function makeAlign(
  horizontal: Alignment['horizontal'] = 'left',
  vertical: Alignment['vertical'] = 'middle',
  wrapText = false
): Partial<Alignment> {
  return { horizontal, vertical, wrapText };
}

function setColWidths(ws: Worksheet, widths: number[]) {
  widths.forEach((w, idx) => {
    ws.getColumn(idx + 1).width = w;
  });
}

function autoFitColumns(ws: Worksheet, minWidth = 10, maxWidth = 38) {
  ws.columns.forEach((col) => {
    if (!col || typeof col.eachCell !== 'function') return;
    let longest = minWidth;
    col.eachCell({ includeEmpty: false }, (cell) => {
      const val = cell.value;
      let str = '';
      if (val === null || val === undefined) return;
      if (typeof val === 'object') {
        if ('result' in val && val.result !== undefined) {
          str = String(val.result);
        } else if ('richText' in val && Array.isArray(val.richText)) {
          str = val.richText.map((rt) => rt.text).join('');
        } else if (val instanceof Date) {
          str = '12-Jan-2026';
        }
      } else {
        str = String(val);
      }
      if (cell.numFmt === FMT_RP && typeof val !== 'string') {
        str = 'Rp 125.000.000';
      }
      if (str.length + 4 > longest) {
        longest = Math.min(maxWidth, str.length + 4);
      }
    });
    if (!col.width || longest > col.width) {
      col.width = Math.max(minWidth, Math.min(maxWidth, longest));
    }
  });
}

function styleTableHeader(ws: Worksheet, rowNum: number, colCount: number, height = 28) {
  const row = ws.getRow(rowNum);
  row.height = height;
  for (let c = 1; c <= colCount; c++) {
    const cell = row.getCell(c);
    cell.fill = solidFill(COLOR.emeraldDeep);
    cell.font = makeFont({ size: 10.5, bold: true, color: COLOR.white });
    cell.border = HEADER_BORDER;
    cell.alignment = makeAlign('center', 'middle', true);
  }
}

function applyKpiCard(
  ws: Worksheet,
  startCol: number,
  endCol: number,
  labelRow: number,
  valueRow: number,
  label: string,
  formula: string,
  cachedResult: string | number,
  numFmt?: string
) {
  ws.mergeCells(labelRow, startCol, labelRow, endCol);
  ws.mergeCells(valueRow, startCol, valueRow, endCol);

  const labelCell = ws.getCell(labelRow, startCol);
  labelCell.value = label;
  labelCell.fill = solidFill(COLOR.mintSoft);
  labelCell.font = makeFont({ size: 9.5, bold: true, color: COLOR.emeraldForest });
  labelCell.alignment = makeAlign('center', 'middle');

  const valueCell = ws.getCell(valueRow, startCol);
  valueCell.value = { formula, result: cachedResult };
  valueCell.fill = solidFill(COLOR.white);
  valueCell.font = makeFont({ size: 14, bold: true, color: COLOR.emeraldDeep });
  valueCell.alignment = makeAlign('center', 'middle');
  if (numFmt) valueCell.numFmt = numFmt;

  for (let c = startCol; c <= endCol; c++) {
    ws.getCell(labelRow, c).border = {
      top: { style: 'medium', color: { argb: COLOR.emeraldPrimary } },
      left: c === startCol ? { style: 'thin', color: { argb: COLOR.border } } : undefined,
      right: c === endCol ? { style: 'thin', color: { argb: COLOR.border } } : undefined,
    };
    ws.getCell(valueRow, c).border = {
      bottom: { style: 'thin', color: { argb: COLOR.border } },
      left: c === startCol ? { style: 'thin', color: { argb: COLOR.border } } : undefined,
      right: c === endCol ? { style: 'thin', color: { argb: COLOR.border } } : undefined,
    };
  }
}

interface GuideConfig {
  title: string;
  subtitle: string;
  brief: string;
  skills: { formula: string; purpose: string }[];
  checklist: { step: string; sheet: string }[];
  notes: string[];
}

function buildPanduanSheet(wb: Workbook, cfg: GuideConfig) {
  const ws = wb.addWorksheet('Panduan_Proyek', {
    properties: { tabColor: { argb: COLOR.emeraldPrimary } },
    views: [{ showGridLines: false }],
  });

  setColWidths(ws, [6, 30, 50, 20]);

  // Top Emerald Banner
  ws.mergeCells('A1:D1');
  ws.getRow(1).height = 12;

  ws.mergeCells('A2:D2');
  const kicker = ws.getCell('A2');
  kicker.value = 'EXCELMASTERY  •  PANDUAN MINI-PROJECT PORTOFOLIO';
  kicker.fill = solidFill(COLOR.emeraldPrimary);
  kicker.font = makeFont({ size: 10, bold: true, color: COLOR.mintSoft });
  kicker.alignment = makeAlign('left', 'bottom');
  kicker.border = {};
  ws.getRow(2).height = 24;

  ws.mergeCells('A3:D3');
  const titleCell = ws.getCell('A3');
  titleCell.value = cfg.title;
  titleCell.fill = solidFill(COLOR.emeraldPrimary);
  titleCell.font = makeFont({ size: 20, bold: true, color: COLOR.white });
  titleCell.alignment = makeAlign('left', 'middle');
  ws.getRow(3).height = 36;

  ws.mergeCells('A4:D4');
  const subCell = ws.getCell('A4');
  subCell.value = cfg.subtitle;
  subCell.fill = solidFill(COLOR.emeraldDeep);
  subCell.font = makeFont({ size: 10.5, italic: true, color: COLOR.mintTint });
  subCell.alignment = makeAlign('left', 'middle');
  ws.getRow(4).height = 24;

  // Indent visual padding by adding subtle left padding via indent
  kicker.alignment = { horizontal: 'left', vertical: 'bottom', indent: 1 };
  titleCell.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  subCell.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };

  ws.getRow(5).height = 12;

  // Section 1: Ringkasan Bisnis
  ws.mergeCells('A6:D6');
  const s1 = ws.getCell('A6');
  s1.value = '1. Ringkasan & Tujuan Proyek';
  s1.fill = solidFill(COLOR.mintSoft);
  s1.font = makeFont({ size: 11.5, bold: true, color: COLOR.emeraldDeep });
  s1.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  s1.border = { bottom: { style: 'thin', color: { argb: COLOR.emeraldPrimary } } };
  ws.getRow(6).height = 26;

  ws.mergeCells('A7:D7');
  const briefCell = ws.getCell('A7');
  briefCell.value = cfg.brief;
  briefCell.fill = solidFill(COLOR.white);
  briefCell.font = makeFont({ size: 10.5, color: COLOR.textDark });
  briefCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true, indent: 1 };
  briefCell.border = THIN_BORDER;
  ws.getRow(7).height = 48;

  ws.getRow(8).height = 12;

  // Section 2: Target Rumus & Skill
  ws.mergeCells('A9:D9');
  const s2 = ws.getCell('A9');
  s2.value = '2. Target Rumus & Skill yang Dilatih';
  s2.fill = solidFill(COLOR.mintSoft);
  s2.font = makeFont({ size: 11.5, bold: true, color: COLOR.emeraldDeep });
  s2.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  s2.border = { bottom: { style: 'thin', color: { argb: COLOR.emeraldPrimary } } };
  ws.getRow(9).height = 26;

  const skillHdr = ws.getRow(10);
  skillHdr.getCell(1).value = 'No';
  skillHdr.getCell(2).value = 'Rumus / Fitur Excel';
  ws.mergeCells('C10:D10');
  skillHdr.getCell(3).value = 'Kegunaan pada Studi Kasus';
  styleTableHeader(ws, 10, 4, 24);

  let rowPtr = 11;
  cfg.skills.forEach((sk, idx) => {
    const row = ws.getRow(rowPtr);
    row.height = 24;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    row.getCell(1).value = idx + 1;
    row.getCell(1).alignment = makeAlign('center', 'middle');
    row.getCell(2).value = sk.formula;
    row.getCell(2).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    row.getCell(2).alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    ws.mergeCells(rowPtr, 3, rowPtr, 4);
    row.getCell(3).value = sk.purpose;
    row.getCell(3).font = makeFont({ size: 10, color: COLOR.textDark });
    row.getCell(3).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true, indent: 1 };
    for (let c = 1; c <= 4; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).border = THIN_BORDER;
    }
    rowPtr++;
  });

  ws.getRow(rowPtr).height = 12;
  rowPtr++;

  // Section 3: Checklist Pengerjaan
  ws.mergeCells(rowPtr, 1, rowPtr, 4);
  const s3 = ws.getCell(rowPtr, 1);
  s3.value = '3. Checklist Latihan Mandiri';
  s3.fill = solidFill(COLOR.mintSoft);
  s3.font = makeFont({ size: 11.5, bold: true, color: COLOR.emeraldDeep });
  s3.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  s3.border = { bottom: { style: 'thin', color: { argb: COLOR.emeraldPrimary } } };
  ws.getRow(rowPtr).height = 26;
  rowPtr++;

  const chkHdr = ws.getRow(rowPtr);
  chkHdr.getCell(1).value = 'No';
  ws.mergeCells(rowPtr, 2, rowPtr, 3);
  chkHdr.getCell(2).value = 'Langkah Pengerjaan';
  chkHdr.getCell(4).value = 'Sheet & Cek';
  styleTableHeader(ws, rowPtr, 4, 24);
  rowPtr++;

  cfg.checklist.forEach((item, idx) => {
    const row = ws.getRow(rowPtr);
    row.height = 24;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    row.getCell(1).value = idx + 1;
    row.getCell(1).alignment = makeAlign('center', 'middle');
    ws.mergeCells(rowPtr, 2, rowPtr, 3);
    row.getCell(2).value = item.step;
    row.getCell(2).font = makeFont({ size: 10, color: COLOR.textDark });
    row.getCell(2).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true, indent: 1 };
    row.getCell(4).value = `[ ]  ${item.sheet}`;
    row.getCell(4).font = makeFont({ size: 9.5, bold: true, color: COLOR.emeraldForest });
    row.getCell(4).alignment = makeAlign('center', 'middle');
    for (let c = 1; c <= 4; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).border = THIN_BORDER;
    }
    rowPtr++;
  });

  ws.getRow(rowPtr).height = 12;
  rowPtr++;

  // Notes section
  ws.mergeCells(rowPtr, 1, rowPtr, 4);
  const s4 = ws.getCell(rowPtr, 1);
  s4.value = '4. Catatan Penting';
  s4.fill = solidFill(COLOR.amberBg);
  s4.font = makeFont({ size: 10.5, bold: true, color: COLOR.amberText });
  s4.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  ws.getRow(rowPtr).height = 22;
  rowPtr++;

  cfg.notes.forEach((note) => {
    ws.mergeCells(rowPtr, 1, rowPtr, 4);
    const nc = ws.getCell(rowPtr, 1);
    nc.value = `•  ${note}`;
    nc.fill = solidFill(COLOR.white);
    nc.font = makeFont({ size: 9.5, color: COLOR.textMuted });
    nc.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true, indent: 1 };
    nc.border = THIN_BORDER;
    ws.getRow(rowPtr).height = 22;
    rowPtr++;
  });

  rowPtr++;
  ws.mergeCells(rowPtr, 1, rowPtr, 4);
  const footer = ws.getCell(rowPtr, 1);
  footer.value = 'ExcelMastery by @alifrahmadian.id  •  Belajar Microsoft Excel Gratis 3 Bulan';
  footer.fill = solidFill(COLOR.mintSoft);
  footer.font = makeFont({ size: 9.5, bold: true, color: COLOR.emeraldForest });
  footer.alignment = makeAlign('center', 'middle');
  footer.border = { top: { style: 'thin', color: { argb: COLOR.emeraldPrimary } } };
  ws.getRow(rowPtr).height = 24;
}

// =========================================================================
// 1. SALES REPORT AUTOMATION (3 Sheets, 28 Transaction Rows)
// =========================================================================
function buildSalesReportWorkbook(wb: Workbook) {
  buildPanduanSheet(wb, {
    title: 'Sales Report Automation',
    subtitle: 'Otomatisasi Rekap Penjualan Multi-Region & Dashboard KPI Eksekutif',
    brief:
      'Anda adalah Data Analyst yang diminta merapikan 28 transaksi penjualan dari 5 kota besar (Jakarta, Bandung, Surabaya, Medan, Makassar) dan menyajikan ringkasan performa omzet otomatis tanpa hitung manual.',
    skills: [
      { formula: '=G2*H2', purpose: 'Menghitung Total_Omzet per transaksi dari Qty × Harga_Satuan.' },
      { formula: '=SUMIF(range, kriteria, sum_range)', purpose: 'Menjumlahkan omzet berdasarkan masing-masing Region dan Kategori Produk.' },
      { formula: '=COUNTIF(range, kriteria)', purpose: 'Menghitung jumlah order per Region dan Kategori.' },
      { formula: '=INDEX / MATCH & MAX', purpose: 'Menemukan nama Region dengan penjualan tertinggi secara otomatis.' },
      { formula: 'Format "Rp "#,##0 & 0.0%', purpose: 'Merapikan tampilan nominal Rupiah dan persentase kontribusi.' },
    ],
    checklist: [
      { step: 'Cek rumus perkalian Total_Omzet pada kolom I di sheet Data_Latihan.', sheet: 'Data_Latihan' },
      { step: 'Ubah salah satu Qty untuk melihat dashboard berubah otomatis.', sheet: 'Data_Latihan' },
      { step: 'Pelajari rumus SUMIF & COUNTIF di tabel Ringkasan per Region.', sheet: 'Dashboard_Rekap' },
      { step: 'Pastikan total kontribusi seluruh region tepat bernilai 100.0%.', sheet: 'Dashboard_Rekap' },
      { step: 'Simpan file hasil eksplorasi Anda sebagai portofolio kerja.', sheet: 'Semua Sheet' },
    ],
    notes: [
      'Seluruh angka pada sheet Dashboard_Rekap terhubung langsung ke Data_Latihan dengan rumus hidup Excel.',
      'Jika Anda menggunakan Excel berbahasa Indonesia, pemisah koma (,) otomatis menyesuaikan menjadi titik koma (;).',
    ],
  });

  // Raw Dataset: 28 realistic Indonesian transactions
  const salesRows: Array<[number, string, string, string, string, string, number, number]> = [
    [1, '2026-03-01', 'TRX-201', 'Jakarta', 'Raka Pratama', 'Laptop', 2, 12500000],
    [2, '2026-03-02', 'TRX-202', 'Bandung', 'Siti Rahma', 'Monitor', 4, 3800000],
    [3, '2026-03-03', 'TRX-203', 'Surabaya', 'Budi Santoso', 'Aksesoris', 10, 450000],
    [4, '2026-03-04', 'TRX-204', 'Medan', 'Dina Permata', 'Laptop', 1, 14200000],
    [5, '2026-03-05', 'TRX-205', 'Makassar', 'Fajar Hidayat', 'Monitor', 3, 4100000],
    [6, '2026-03-06', 'TRX-206', 'Jakarta', 'Raka Pratama', 'Aksesoris', 15, 350000],
    [7, '2026-03-07', 'TRX-207', 'Bandung', 'Siti Rahma', 'Laptop', 2, 11800000],
    [8, '2026-03-08', 'TRX-208', 'Surabaya', 'Budi Santoso', 'Printer', 2, 3200000],
    [9, '2026-03-09', 'TRX-209', 'Jakarta', 'Nadia Putri', 'Monitor', 5, 3900000],
    [10, '2026-03-10', 'TRX-210', 'Medan', 'Dina Permata', 'Aksesoris', 12, 420000],
    [11, '2026-03-11', 'TRX-211', 'Makassar', 'Fajar Hidayat', 'Laptop', 1, 13500000],
    [12, '2026-03-12', 'TRX-212', 'Bandung', 'Siti Rahma', 'Printer', 3, 2900000],
    [13, '2026-03-13', 'TRX-213', 'Surabaya', 'Budi Santoso', 'Laptop', 2, 12900000],
    [14, '2026-03-14', 'TRX-214', 'Jakarta', 'Raka Pratama', 'Laptop', 3, 15200000],
    [15, '2026-03-15', 'TRX-215', 'Medan', 'Dina Permata', 'Monitor', 2, 3750000],
    [16, '2026-03-16', 'TRX-216', 'Makassar', 'Fajar Hidayat', 'Aksesoris', 8, 500000],
    [17, '2026-03-17', 'TRX-217', 'Jakarta', 'Nadia Putri', 'Printer', 4, 3100000],
    [18, '2026-03-18', 'TRX-218', 'Bandung', 'Siti Rahma', 'Aksesoris', 9, 480000],
    [19, '2026-03-19', 'TRX-219', 'Surabaya', 'Budi Santoso', 'Monitor', 3, 4050000],
    [20, '2026-03-20', 'TRX-220', 'Medan', 'Dina Permata', 'Printer', 2, 2850000],
    [21, '2026-03-21', 'TRX-221', 'Jakarta', 'Raka Pratama', 'Monitor', 4, 4200000],
    [22, '2026-03-22', 'TRX-222', 'Makassar', 'Fajar Hidayat', 'Printer', 1, 3150000],
    [23, '2026-03-23', 'TRX-223', 'Bandung', 'Siti Rahma', 'Laptop', 1, 14800000],
    [24, '2026-03-24', 'TRX-224', 'Surabaya', 'Budi Santoso', 'Aksesoris', 14, 390000],
    [25, '2026-03-25', 'TRX-225', 'Jakarta', 'Nadia Putri', 'Laptop', 2, 13200000],
    [26, '2026-03-26', 'TRX-226', 'Medan', 'Dina Permata', 'Laptop', 1, 12100000],
    [27, '2026-03-27', 'TRX-227', 'Makassar', 'Fajar Hidayat', 'Laptop', 1, 11900000],
    [28, '2026-03-28', 'TRX-228', 'Surabaya', 'Budi Santoso', 'Laptop', 2, 13600000],
  ];

  // Sheet 2: Data_Latihan
  const wsData = wb.addWorksheet('Data_Latihan', {
    properties: { tabColor: { argb: COLOR.emeraldDeep } },
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const headers = [
    'No',
    'Tanggal',
    'ID_Transaksi',
    'Region',
    'Sales_Rep',
    'Kategori_Produk',
    'Qty',
    'Harga_Satuan',
    'Total_Omzet',
  ];
  wsData.addRow(headers);
  styleTableHeader(wsData, 1, headers.length);

  salesRows.forEach((r, idx) => {
    const excelRow = idx + 2;
    const totalVal = r[6] * r[7];
    const row = wsData.addRow([
      r[0],
      new Date(`${r[1]}T00:00:00Z`),
      r[2],
      r[3],
      r[4],
      r[5],
      r[6],
      r[7],
      { formula: `G${excelRow}*H${excelRow}`, result: totalVal },
    ]);
    row.height = 20;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    for (let c = 1; c <= 9; c++) {
      const cell = row.getCell(c);
      cell.fill = solidFill(bg);
      cell.font = makeFont({ size: 10 });
      cell.border = THIN_BORDER;
    }
    row.getCell(1).alignment = makeAlign('center');
    row.getCell(2).numFmt = FMT_DATE;
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(3).alignment = makeAlign('center');
    row.getCell(7).numFmt = FMT_INT;
    row.getCell(7).alignment = makeAlign('center');
    row.getCell(8).numFmt = FMT_RP;
    row.getCell(8).alignment = makeAlign('right');
    row.getCell(9).numFmt = FMT_RP;
    row.getCell(9).alignment = makeAlign('right');
    row.getCell(9).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
  });

  // Total Row (row 30)
  const grandTotal = salesRows.reduce((s, r) => s + r[6] * r[7], 0);
  const totalQty = salesRows.reduce((s, r) => s + r[6], 0);
  const totRow = wsData.addRow([
    '',
    '',
    '',
    '',
    '',
    'TOTAL KESELURUHAN',
    { formula: 'SUM(G2:G29)', result: totalQty },
    '',
    { formula: 'SUM(I2:I29)', result: grandTotal },
  ]);
  totRow.height = 24;
  for (let c = 1; c <= 9; c++) {
    const cell = totRow.getCell(c);
    cell.fill = solidFill(COLOR.mintSoft);
    cell.font = makeFont({ size: 10.5, bold: true, color: COLOR.emeraldDeep });
    cell.border = TOTAL_BORDER;
  }
  totRow.getCell(6).alignment = makeAlign('right');
  totRow.getCell(7).alignment = makeAlign('center');
  totRow.getCell(7).numFmt = FMT_INT;
  totRow.getCell(9).alignment = makeAlign('right');
  totRow.getCell(9).numFmt = FMT_RP;

  wsData.autoFilter = 'A1:I29';
  autoFitColumns(wsData, 9, 26);

  // Sheet 3: Dashboard_Rekap
  const wsDash = wb.addWorksheet('Dashboard_Rekap', {
    properties: { tabColor: { argb: COLOR.emeraldForest } },
    views: [{ showGridLines: false }],
  });

  setColWidths(wsDash, [22, 16, 20, 16, 18, 16, 16, 16]);

  wsDash.mergeCells('A1:H1');
  const dashTitle = wsDash.getCell('A1');
  dashTitle.value = 'DASHBOARD REKAP PENJUALAN  •  EXECUTIVE SUMMARY';
  dashTitle.fill = solidFill(COLOR.emeraldPrimary);
  dashTitle.font = makeFont({ size: 16, bold: true, color: COLOR.white });
  dashTitle.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(1).height = 36;

  wsDash.mergeCells('A2:H2');
  const dashSub = wsDash.getCell('A2');
  dashSub.value = 'Seluruh metrik di bawah ini dihitung otomatis dengan rumus live dari sheet Data_Latihan';
  dashSub.fill = solidFill(COLOR.emeraldDeep);
  dashSub.font = makeFont({ size: 10, italic: true, color: COLOR.mintTint });
  dashSub.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(2).height = 20;

  wsDash.getRow(3).height = 12;
  wsDash.getRow(4).height = 20;
  wsDash.getRow(5).height = 32;

  // Compute cached values for KPI cards
  const regions = ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Makassar'];
  const regionTotals = regions.map((reg) =>
    salesRows.filter((r) => r[3] === reg).reduce((s, r) => s + r[6] * r[7], 0)
  );
  const topRegionIdx = regionTotals.indexOf(Math.max(...regionTotals));
  const avgOrder = grandTotal / salesRows.length;

  applyKpiCard(wsDash, 1, 2, 4, 5, 'TOTAL OMZET', 'SUM(Data_Latihan!I2:I29)', grandTotal, FMT_RP);
  applyKpiCard(wsDash, 3, 4, 4, 5, 'TOTAL TRANSAKSI', 'COUNTA(Data_Latihan!C2:C29)', salesRows.length, FMT_INT);
  applyKpiCard(wsDash, 5, 6, 4, 5, 'RATA-RATA ORDER', 'AVERAGE(Data_Latihan!I2:I29)', avgOrder, FMT_RP);
  applyKpiCard(wsDash, 7, 8, 4, 5, 'REGION TERBAIK', 'INDEX(A9:A13,MATCH(MAX(C9:C13),C9:C13,0))', regions[topRegionIdx]);

  wsDash.getRow(6).height = 14;

  // Table 1: Ringkasan per Region
  wsDash.mergeCells('A7:E7');
  const t1Title = wsDash.getCell('A7');
  t1Title.value = 'Ringkasan Penjualan per Region';
  t1Title.font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });
  wsDash.getRow(7).height = 22;

  const t1Hdr = wsDash.getRow(8);
  ['Region', 'Jml Transaksi', 'Total Omzet', 'Kontribusi %', 'Status Target (≥20Jt)'].forEach(
    (h, idx) => {
      t1Hdr.getCell(idx + 1).value = h;
    }
  );
  styleTableHeader(wsDash, 8, 5, 26);

  regions.forEach((reg, idx) => {
    const rNum = 9 + idx;
    const countVal = salesRows.filter((r) => r[3] === reg).length;
    const sumVal = regionTotals[idx];
    const row = wsDash.getRow(rNum);
    row.height = 22;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;

    row.getCell(1).value = reg;
    row.getCell(2).value = { formula: `COUNTIF(Data_Latihan!$D$2:$D$29,A${rNum})`, result: countVal };
    row.getCell(3).value = { formula: `SUMIF(Data_Latihan!$D$2:$D$29,A${rNum},Data_Latihan!$I$2:$I$29)`, result: sumVal };
    row.getCell(4).value = { formula: `C${rNum}/$C$14`, result: sumVal / grandTotal };
    row.getCell(5).value = { formula: `IF(C${rNum}>=20000000,"Tercapai","Perlu Dorong")`, result: sumVal >= 20000000 ? 'Tercapai' : 'Perlu Dorong' };

    for (let c = 1; c <= 5; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({ size: 10 });
      row.getCell(c).border = THIN_BORDER;
    }
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(2).numFmt = FMT_INT;
    row.getCell(3).alignment = makeAlign('right');
    row.getCell(3).numFmt = FMT_RP;
    row.getCell(4).alignment = makeAlign('right');
    row.getCell(4).numFmt = FMT_PCT;
    row.getCell(5).alignment = makeAlign('center');
    row.getCell(5).fill = solidFill(sumVal >= 20000000 ? COLOR.greenBg : COLOR.amberBg);
    row.getCell(5).font = makeFont({
      size: 9.5,
      bold: true,
      color: sumVal >= 20000000 ? COLOR.greenText : COLOR.amberText,
    });
  });

  // Total Row (row 14)
  const rTot = wsDash.getRow(14);
  rTot.height = 24;
  rTot.getCell(1).value = 'TOTAL';
  rTot.getCell(2).value = { formula: 'SUM(B9:B13)', result: salesRows.length };
  rTot.getCell(3).value = { formula: 'SUM(C9:C13)', result: grandTotal };
  rTot.getCell(4).value = { formula: 'SUM(D9:D13)', result: 1 };
  rTot.getCell(5).value = '-';
  for (let c = 1; c <= 5; c++) {
    rTot.getCell(c).fill = solidFill(COLOR.mintSoft);
    rTot.getCell(c).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    rTot.getCell(c).border = TOTAL_BORDER;
  }
  rTot.getCell(2).alignment = makeAlign('center');
  rTot.getCell(3).alignment = makeAlign('right');
  rTot.getCell(3).numFmt = FMT_RP;
  rTot.getCell(4).alignment = makeAlign('right');
  rTot.getCell(4).numFmt = FMT_PCT;
  rTot.getCell(5).alignment = makeAlign('center');

  // Table 2: Ringkasan per Kategori Produk
  wsDash.getRow(15).height = 14;
  wsDash.mergeCells('A16:D16');
  const t2Title = wsDash.getCell('A16');
  t2Title.value = 'Ringkasan per Kategori Produk';
  t2Title.font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });
  wsDash.getRow(16).height = 22;

  const t2Hdr = wsDash.getRow(17);
  ['Kategori Produk', 'Jml Transaksi', 'Total Omzet', 'Kontribusi %'].forEach((h, idx) => {
    t2Hdr.getCell(idx + 1).value = h;
  });
  styleTableHeader(wsDash, 17, 4, 24);

  const categories = ['Laptop', 'Monitor', 'Printer', 'Aksesoris'];
  categories.forEach((cat, idx) => {
    const rNum = 18 + idx;
    const countVal = salesRows.filter((r) => r[5] === cat).length;
    const sumVal = salesRows.filter((r) => r[5] === cat).reduce((s, r) => s + r[6] * r[7], 0);
    const row = wsDash.getRow(rNum);
    row.height = 22;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    row.getCell(1).value = cat;
    row.getCell(2).value = { formula: `COUNTIF(Data_Latihan!$F$2:$F$29,A${rNum})`, result: countVal };
    row.getCell(3).value = { formula: `SUMIF(Data_Latihan!$F$2:$F$29,A${rNum},Data_Latihan!$I$2:$I$29)`, result: sumVal };
    row.getCell(4).value = { formula: `C${rNum}/$C$22`, result: sumVal / grandTotal };
    for (let c = 1; c <= 4; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({ size: 10 });
      row.getCell(c).border = THIN_BORDER;
    }
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(3).alignment = makeAlign('right');
    row.getCell(3).numFmt = FMT_RP;
    row.getCell(4).alignment = makeAlign('right');
    row.getCell(4).numFmt = FMT_PCT;
  });

  const cTot = wsDash.getRow(22);
  cTot.height = 24;
  cTot.getCell(1).value = 'TOTAL';
  cTot.getCell(2).value = { formula: 'SUM(B18:B21)', result: salesRows.length };
  cTot.getCell(3).value = { formula: 'SUM(C18:C21)', result: grandTotal };
  cTot.getCell(4).value = { formula: 'SUM(D18:D21)', result: 1 };
  for (let c = 1; c <= 4; c++) {
    cTot.getCell(c).fill = solidFill(COLOR.mintSoft);
    cTot.getCell(c).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    cTot.getCell(c).border = TOTAL_BORDER;
  }
  cTot.getCell(2).alignment = makeAlign('center');
  cTot.getCell(3).alignment = makeAlign('right');
  cTot.getCell(3).numFmt = FMT_RP;
  cTot.getCell(4).alignment = makeAlign('right');
  cTot.getCell(4).numFmt = FMT_PCT;
}

// =========================================================================
// 2. HR ATTENDANCE TRACKER (3 Sheets, 30 Attendance Rows)
// =========================================================================
function buildHrAttendanceWorkbook(wb: Workbook) {
  buildPanduanSheet(wb, {
    title: 'HR Attendance Tracker',
    subtitle: 'Monitoring Kehadiran Karyawan Bulanan dengan Validasi Data & COUNTIFS',
    brief:
      'Tim HR membutuhkan rekap kehadiran otomatis dari 30 catatan absensi 6 karyawan lintas divisi. Setiap status (Hadir, Izin, Sakit, Cuti, Alpha) dihitung otomatis ke dalam Attendance Rate % bulanan.',
    skills: [
      { formula: '=COUNTIFS(crit1, val1, crit2, val2)', purpose: 'Menghitung total Hadir, Izin, Sakit, Cuti, dan Alpha per karyawan.' },
      { formula: 'Data Validation (Dropdown)', purpose: 'Menjaga konsistensi input status di sheet Data_Latihan.' },
      { formula: '=Hadir / Total_Hari', purpose: 'Menghitung persentase tingkat kehadiran bulanan tiap karyawan.' },
      { formula: 'Format dd-mmm-yyyy & 0.0%', purpose: 'Standarisasi format tanggal Indonesia dan rasio kehadiran.' },
    ],
    checklist: [
      { step: 'Klik salah satu sel di kolom Status pada Data_Latihan untuk mencoba dropdown.', sheet: 'Data_Latihan' },
      { step: 'Ubah status "Alpha" menjadi "Izin" lalu cek perubahan angka di dashboard.', sheet: 'Data_Latihan' },
      { step: 'Amati rumus COUNTIFS untuk setiap kolom status di Dashboard_Rekap.', sheet: 'Dashboard_Rekap' },
      { step: 'Evaluasi karyawan dengan Attendance Rate di bawah 85%.', sheet: 'Dashboard_Rekap' },
    ],
    notes: [
      'Kolom F (Status) dilengkapi validasi dropdown: Hadir, Izin, Sakit, Cuti, Alpha.',
      'Dashboard_Rekap menghitung seluruh metrik secara otomatis menggunakan rumus COUNTIFS.',
    ],
  });

  const employees = [
    { nip: 'EMP-01', name: 'Rizky Pratama', div: 'Operations' },
    { nip: 'EMP-02', name: 'Siti Rahma', div: 'Finance' },
    { nip: 'EMP-03', name: 'Budi Santoso', div: 'Sales' },
    { nip: 'EMP-04', name: 'Ayu Lestari', div: 'HR' },
    { nip: 'EMP-05', name: 'Dimas Wijaya', div: 'Operations' },
    { nip: 'EMP-06', name: 'Laras Putri', div: 'Marketing' },
  ];

  const dates = ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'];
  const statusMatrix: string[][] = [
    ['Hadir', 'Hadir', 'Hadir', 'Hadir', 'Izin'],
    ['Hadir', 'Hadir', 'Hadir', 'Hadir', 'Hadir'],
    ['Hadir', 'Izin', 'Hadir', 'Sakit', 'Hadir'],
    ['Hadir', 'Hadir', 'Cuti', 'Hadir', 'Hadir'],
    ['Hadir', 'Alpha', 'Hadir', 'Hadir', 'Hadir'],
    ['Hadir', 'Hadir', 'Hadir', 'Cuti', 'Cuti'],
  ];

  const jamMasukMap: Record<string, string> = {
    Hadir: '08:02',
    Izin: '-',
    Sakit: '-',
    Cuti: '-',
    Alpha: '-',
  };

  const ketMap: Record<string, string> = {
    Hadir: 'Tepat waktu',
    Izin: 'Keperluan keluarga',
    Sakit: 'Surat keterangan dokter',
    Cuti: 'Cuti tahunan disetujui',
    Alpha: 'Tanpa keterangan',
  };

  const hrRows: Array<{
    no: number;
    nip: string;
    name: string;
    div: string;
    date: string;
    status: string;
    jam: string;
    ket: string;
  }> = [];

  let no = 1;
  employees.forEach((emp, eIdx) => {
    dates.forEach((dt, dIdx) => {
      const status = statusMatrix[eIdx][dIdx];
      hrRows.push({
        no: no++,
        nip: emp.nip,
        name: emp.name,
        div: emp.div,
        date: dt,
        status,
        jam: status === 'Hadir' ? `08:0${(no + dIdx) % 9}` : jamMasukMap[status],
        ket: ketMap[status],
      });
    });
  });

  // Sheet 2: Data_Latihan
  const wsData = wb.addWorksheet('Data_Latihan', {
    properties: { tabColor: { argb: COLOR.emeraldDeep } },
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const headers = [
    'No',
    'NIP',
    'Nama_Karyawan',
    'Divisi',
    'Tanggal',
    'Status',
    'Jam_Masuk',
    'Keterangan',
  ];
  wsData.addRow(headers);
  styleTableHeader(wsData, 1, headers.length);

  hrRows.forEach((r, idx) => {
    const row = wsData.addRow([
      r.no,
      r.nip,
      r.name,
      r.div,
      new Date(`${r.date}T00:00:00Z`),
      r.status,
      r.jam,
      r.ket,
    ]);
    row.height = 20;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    for (let c = 1; c <= 8; c++) {
      const cell = row.getCell(c);
      cell.fill = solidFill(bg);
      cell.font = makeFont({ size: 10 });
      cell.border = THIN_BORDER;
    }
    row.getCell(1).alignment = makeAlign('center');
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(5).numFmt = FMT_DATE;
    row.getCell(5).alignment = makeAlign('center');
    row.getCell(6).alignment = makeAlign('center');
    row.getCell(7).alignment = makeAlign('center');

    // Status pill color highlight
    if (r.status === 'Hadir') {
      row.getCell(6).fill = solidFill(COLOR.greenBg);
      row.getCell(6).font = makeFont({ size: 9.5, bold: true, color: COLOR.greenText });
    } else if (r.status === 'Alpha') {
      row.getCell(6).fill = solidFill(COLOR.redBg);
      row.getCell(6).font = makeFont({ size: 9.5, bold: true, color: COLOR.redText });
    } else {
      row.getCell(6).fill = solidFill(COLOR.amberBg);
      row.getCell(6).font = makeFont({ size: 9.5, bold: true, color: COLOR.amberText });
    }

    // Add real Excel dropdown data validation
    row.getCell(6).dataValidation = {
      type: 'list',
      allowBlank: false,
      formulae: ['"Hadir,Izin,Sakit,Cuti,Alpha"'],
      showErrorMessage: true,
      errorTitle: 'Status Tidak Valid',
      error: 'Pilih salah satu status: Hadir, Izin, Sakit, Cuti, atau Alpha.',
    };
  });

  // Validation legend note below table
  wsData.mergeCells('A33:H33');
  const note = wsData.getCell('A33');
  note.value = 'Catatan Validasi: Kolom F (Status) memiliki dropdown resmi berisi Hadir, Izin, Sakit, Cuti, dan Alpha.';
  note.font = makeFont({ size: 9.5, italic: true, color: COLOR.textMuted });
  note.fill = solidFill(COLOR.mintSoft);
  note.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsData.getRow(33).height = 20;

  wsData.autoFilter = 'A1:H31';
  autoFitColumns(wsData, 9, 28);

  // Sheet 3: Dashboard_Rekap
  const wsDash = wb.addWorksheet('Dashboard_Rekap', {
    properties: { tabColor: { argb: COLOR.emeraldForest } },
    views: [{ showGridLines: false }],
  });

  setColWidths(wsDash, [12, 22, 16, 10, 10, 10, 10, 10, 13, 18]);

  wsDash.mergeCells('A1:J1');
  const dashTitle = wsDash.getCell('A1');
  dashTitle.value = 'DASHBOARD REKAP KEHADIRAN KARYAWAN (BULANAN)';
  dashTitle.fill = solidFill(COLOR.emeraldPrimary);
  dashTitle.font = makeFont({ size: 16, bold: true, color: COLOR.white });
  dashTitle.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(1).height = 36;

  wsDash.mergeCells('A2:J2');
  const dashSub = wsDash.getCell('A2');
  dashSub.value = 'Seluruh rekap per status menggunakan rumus COUNTIFS dinamis dari sheet Data_Latihan';
  dashSub.fill = solidFill(COLOR.emeraldDeep);
  dashSub.font = makeFont({ size: 10, italic: true, color: COLOR.mintTint });
  dashSub.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(2).height = 20;

  wsDash.getRow(3).height = 12;
  wsDash.getRow(4).height = 20;
  wsDash.getRow(5).height = 32;

  const totalHadir = hrRows.filter((r) => r.status === 'Hadir').length;
  applyKpiCard(wsDash, 1, 2, 4, 5, 'TOTAL KARYAWAN', 'COUNTA(A9:A14)', employees.length, FMT_INT);
  applyKpiCard(wsDash, 3, 5, 4, 5, 'TOTAL LOG ABSENSI', 'COUNTA(Data_Latihan!B2:B31)', hrRows.length, FMT_INT);
  applyKpiCard(wsDash, 6, 8, 4, 5, 'TOTAL HADIR', 'COUNTIF(Data_Latihan!F2:F31,"Hadir")', totalHadir, FMT_INT);
  applyKpiCard(
    wsDash,
    9,
    10,
    4,
    5,
    'ATTENDANCE RATE',
    'COUNTIF(Data_Latihan!F2:F31,"Hadir")/COUNTA(Data_Latihan!F2:F31)',
    totalHadir / hrRows.length,
    FMT_PCT
  );

  wsDash.getRow(6).height = 14;
  wsDash.mergeCells('A7:J7');
  const tTitle = wsDash.getCell('A7');
  tTitle.value = 'Rekapitulasi Kehadiran per Karyawan';
  tTitle.font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });
  wsDash.getRow(7).height = 22;

  const hdr = wsDash.getRow(8);
  ['NIP', 'Nama Karyawan', 'Divisi', 'Hadir', 'Izin', 'Sakit', 'Cuti', 'Alpha', 'Total Hari', 'Attendance Rate %'].forEach(
    (h, idx) => {
      hdr.getCell(idx + 1).value = h;
    }
  );
  styleTableHeader(wsDash, 8, 10, 26);

  const statuses = ['Hadir', 'Izin', 'Sakit', 'Cuti', 'Alpha'];
  employees.forEach((emp, idx) => {
    const rNum = 9 + idx;
    const row = wsDash.getRow(rNum);
    row.height = 22;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;

    row.getCell(1).value = emp.nip;
    row.getCell(2).value = emp.name;
    row.getCell(3).value = emp.div;

    let empHadir = 0;
    statuses.forEach((st, sIdx) => {
      const cnt = hrRows.filter((r) => r.nip === emp.nip && r.status === st).length;
      if (st === 'Hadir') empHadir = cnt;
      row.getCell(4 + sIdx).value = {
        formula: `COUNTIFS(Data_Latihan!$B$2:$B$31,$A${rNum},Data_Latihan!$F$2:$F$31,"${st}")`,
        result: cnt,
      };
    });

    row.getCell(9).value = { formula: `SUM(D${rNum}:H${rNum})`, result: 5 };
    row.getCell(10).value = { formula: `IF(I${rNum}>0,D${rNum}/I${rNum},0)`, result: empHadir / 5 };

    for (let c = 1; c <= 10; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({ size: 10 });
      row.getCell(c).border = THIN_BORDER;
    }
    row.getCell(1).alignment = makeAlign('center');
    for (let c = 4; c <= 9; c++) {
      row.getCell(c).alignment = makeAlign('center');
      row.getCell(c).numFmt = FMT_INT;
    }
    row.getCell(10).alignment = makeAlign('right');
    row.getCell(10).numFmt = FMT_PCT;
    row.getCell(10).font = makeFont({
      size: 10,
      bold: true,
      color: empHadir / 5 >= 0.8 ? COLOR.greenText : COLOR.amberText,
    });
  });

  const totRow = wsDash.getRow(15);
  totRow.height = 24;
  totRow.getCell(1).value = 'TOTAL';
  totRow.getCell(2).value = '';
  totRow.getCell(3).value = '';
  ['D', 'E', 'F', 'G', 'H', 'I'].forEach((colLetter, i) => {
    const sum =
      colLetter === 'I'
        ? hrRows.length
        : hrRows.filter((r) => r.status === statuses[i]).length;
    totRow.getCell(4 + i).value = { formula: `SUM(${colLetter}9:${colLetter}14)`, result: sum };
  });
  totRow.getCell(10).value = { formula: 'IF(I15>0,D15/I15,0)', result: totalHadir / hrRows.length };

  for (let c = 1; c <= 10; c++) {
    totRow.getCell(c).fill = solidFill(COLOR.mintSoft);
    totRow.getCell(c).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    totRow.getCell(c).border = TOTAL_BORDER;
  }
  for (let c = 4; c <= 9; c++) totRow.getCell(c).alignment = makeAlign('center');
  totRow.getCell(10).alignment = makeAlign('right');
  totRow.getCell(10).numFmt = FMT_PCT;
}

// =========================================================================
// 3. FINANCIAL CASHFLOW & HPP TRACKER (3 Sheets, 24 Rows)
// =========================================================================
function buildCashflowWorkbook(wb: Workbook) {
  buildPanduanSheet(wb, {
    title: 'Financial Cashflow & HPP Tracker',
    subtitle: 'Pembukuan Arus Kas UMKM, Modal Pokok (HPP), dan Margin Profit Otomatis',
    brief:
      'Sebagai pemilik UMKM, Anda perlu memisahkan pendapatan penjualan, Harga Pokok Penjualan (HPP), dan beban operasional harian untuk mengetahui laba bersih serta persentase margin keuntungan secara akurat.',
    skills: [
      { formula: '=IF(kondisi, benar, salah)', purpose: 'Memisahkan nilai transaksi ke kolom Kas_Masuk atau Kas_Keluar otomatis.' },
      { formula: '=SUMIF(range, kriteria, sum_range)', purpose: 'Menghitung total Penjualan, HPP, dan Operasional di sheet rekap.' },
      { formula: 'Persentase Margin %', purpose: 'Menghitung Gross Margin % dan Net Margin % usaha secara otomatis.' },
      { formula: 'Format "Rp "#,##0 & IF Status', purpose: 'Menampilkan status "Profitable" atau "Rugi" otomatis dari laba bersih.' },
    ],
    checklist: [
      { step: 'Tinjau pemisahan Kas_Masuk & Kas_Keluar memakai fungsi IF di Data_Latihan.', sheet: 'Data_Latihan' },
      { step: 'Tambahkan 1 transaksi penjualan baru di baris berikutnya jika ingin latihan.', sheet: 'Data_Latihan' },
      { step: 'Cek perhitungan Laba Kotor, Laba Bersih, dan Net Margin % di Dashboard_Rekap.', sheet: 'Dashboard_Rekap' },
      { step: 'Identifikasi komponen biaya terbesar yang memengaruhi profit.', sheet: 'Dashboard_Rekap' },
    ],
    notes: [
      'Kategori transaksi menggunakan validasi dropdown: Penjualan, HPP, dan Operasional.',
      'Semua KPI pada sheet Dashboard_Rekap terhubung langsung ke Data_Latihan.',
    ],
  });

  const cashRows: Array<[number, string, string, string, string, number, number]> = [
    [1, '2026-03-01', 'CF-001', 'Penjualan', 'Paket Kopi Susu Literan (Online)', 24, 95000],
    [2, '2026-03-02', 'CF-002', 'HPP', 'Biji Kopi Arabika & Robusta (Kg)', 10, 145000],
    [3, '2026-03-03', 'CF-003', 'HPP', 'Susu UHT Full Cream (Karton)', 8, 210000],
    [4, '2026-03-04', 'CF-004', 'Operasional', 'Sewa Booth Bulanan', 1, 2500000],
    [5, '2026-03-05', 'CF-005', 'Penjualan', 'Es Kopi Gula Aren (Cup)', 180, 22000],
    [6, '2026-03-06', 'CF-006', 'HPP', 'Gula Aren Organik & Syrup', 6, 85000],
    [7, '2026-03-07', 'CF-007', 'Operasional', 'Listrik & Air Toko', 1, 650000],
    [8, '2026-03-08', 'CF-008', 'Penjualan', 'Pastry Croissant & Cookies', 95, 25000],
    [9, '2026-03-09', 'CF-009', 'HPP', 'Supplier Pastry Harian (Batch)', 3, 420000],
    [10, '2026-03-10', 'CF-010', 'Penjualan', 'Pesanan Catering Kantor A', 40, 35000],
    [11, '2026-03-11', 'CF-011', 'Operasional', 'Iklan Instagram & TikTok Ads', 1, 1200000],
    [12, '2026-03-12', 'CF-012', 'HPP', 'Cup Sablon, Tutup & Sedotan', 5, 195000],
    [13, '2026-03-13', 'CF-013', 'Penjualan', 'Cold Brew Botol 250ml', 75, 28000],
    [14, '2026-03-14', 'CF-014', 'Operasional', 'Gaji Part-Time Barista', 2, 1350000],
    [15, '2026-03-15', 'CF-015', 'Penjualan', 'Matcha Latte & Non-Coffee', 140, 26000],
    [16, '2026-03-16', 'CF-016', 'HPP', 'Bubuk Matcha Jepang Premium', 4, 240000],
    [17, '2026-03-17', 'CF-017', 'Operasional', 'Biaya Internet & Aplikasi POS', 1, 450000],
    [18, '2026-03-18', 'CF-018', 'Penjualan', 'Paket Hampers Kopi Lebaran', 30, 125000],
    [19, '2026-03-19', 'CF-019', 'HPP', 'Box Packaging & Pita Hampers', 30, 24000],
    [20, '2026-03-20', 'CF-020', 'Penjualan', 'Es Kopi Gula Aren (Cup)', 210, 22000],
    [21, '2026-03-21', 'CF-021', 'HPP', 'Es Batu Kristal & Air Galon', 15, 25000],
    [22, '2026-03-22', 'CF-022', 'Operasional', 'Biaya Kebersihan & Parkir', 1, 300000],
    [23, '2026-03-23', 'CF-023', 'Penjualan', 'Pesanan Meeting Perusahaan B', 50, 38000],
    [24, '2026-03-24', 'CF-024', 'Penjualan', 'Paket Kopi Susu Literan (Offline)', 18, 95000],
  ];

  // Sheet 2: Data_Latihan
  const wsData = wb.addWorksheet('Data_Latihan', {
    properties: { tabColor: { argb: COLOR.emeraldDeep } },
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const headers = [
    'No',
    'Tanggal',
    'ID_Transaksi',
    'Kategori',
    'Keterangan',
    'Qty',
    'Harga_Satuan',
    'Kas_Masuk',
    'Kas_Keluar',
    'Arus_Bersih',
  ];
  wsData.addRow(headers);
  styleTableHeader(wsData, 1, headers.length);

  let sumIn = 0;
  let sumOut = 0;
  cashRows.forEach((r, idx) => {
    const excelRow = idx + 2;
    const isSale = r[3] === 'Penjualan';
    const nominal = r[5] * r[6];
    const masuk = isSale ? nominal : 0;
    const keluar = isSale ? 0 : nominal;
    sumIn += masuk;
    sumOut += keluar;

    const row = wsData.addRow([
      r[0],
      new Date(`${r[1]}T00:00:00Z`),
      r[2],
      r[3],
      r[4],
      r[5],
      r[6],
      { formula: `IF(D${excelRow}="Penjualan",F${excelRow}*G${excelRow},0)`, result: masuk },
      { formula: `IF(D${excelRow}<>"Penjualan",F${excelRow}*G${excelRow},0)`, result: keluar },
      { formula: `H${excelRow}-I${excelRow}`, result: masuk - keluar },
    ]);
    row.height = 20;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    for (let c = 1; c <= 10; c++) {
      const cell = row.getCell(c);
      cell.fill = solidFill(bg);
      cell.font = makeFont({ size: 10 });
      cell.border = THIN_BORDER;
    }
    row.getCell(1).alignment = makeAlign('center');
    row.getCell(2).numFmt = FMT_DATE;
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(3).alignment = makeAlign('center');
    row.getCell(4).alignment = makeAlign('center');
    row.getCell(4).dataValidation = {
      type: 'list',
      allowBlank: false,
      formulae: ['"Penjualan,HPP,Operasional"'],
    };
    row.getCell(6).alignment = makeAlign('center');
    [7, 8, 9, 10].forEach((c) => {
      row.getCell(c).numFmt = FMT_RP;
      row.getCell(c).alignment = makeAlign('right');
    });
    if (isSale) {
      row.getCell(4).fill = solidFill(COLOR.greenBg);
      row.getCell(4).font = makeFont({ size: 9.5, bold: true, color: COLOR.greenText });
      row.getCell(10).font = makeFont({ size: 10, bold: true, color: COLOR.greenText });
    } else {
      row.getCell(4).fill = solidFill(r[3] === 'HPP' ? COLOR.amberBg : COLOR.redBg);
      row.getCell(4).font = makeFont({
        size: 9.5,
        bold: true,
        color: r[3] === 'HPP' ? COLOR.amberText : COLOR.redText,
      });
      row.getCell(10).font = makeFont({ size: 10, bold: true, color: COLOR.redText });
    }
  });

  const totRow = wsData.addRow([
    '',
    '',
    '',
    '',
    'TOTAL ARUS KAS',
    '',
    '',
    { formula: 'SUM(H2:H25)', result: sumIn },
    { formula: 'SUM(I2:I25)', result: sumOut },
    { formula: 'SUM(J2:J25)', result: sumIn - sumOut },
  ]);
  totRow.height = 24;
  for (let c = 1; c <= 10; c++) {
    const cell = totRow.getCell(c);
    cell.fill = solidFill(COLOR.mintSoft);
    cell.font = makeFont({ size: 10.5, bold: true, color: COLOR.emeraldDeep });
    cell.border = TOTAL_BORDER;
  }
  totRow.getCell(5).alignment = makeAlign('right');
  [8, 9, 10].forEach((c) => {
    totRow.getCell(c).alignment = makeAlign('right');
    totRow.getCell(c).numFmt = FMT_RP;
  });

  wsData.autoFilter = 'A1:J25';
  autoFitColumns(wsData, 9, 32);

  // Sheet 3: Dashboard_Rekap
  const totalSales = cashRows
    .filter((r) => r[3] === 'Penjualan')
    .reduce((s, r) => s + r[5] * r[6], 0);
  const totalHpp = cashRows
    .filter((r) => r[3] === 'HPP')
    .reduce((s, r) => s + r[5] * r[6], 0);
  const totalOps = cashRows
    .filter((r) => r[3] === 'Operasional')
    .reduce((s, r) => s + r[5] * r[6], 0);
  const grossProfit = totalSales - totalHpp;
  const netProfit = grossProfit - totalOps;

  const wsDash = wb.addWorksheet('Dashboard_Rekap', {
    properties: { tabColor: { argb: COLOR.emeraldForest } },
    views: [{ showGridLines: false }],
  });

  setColWidths(wsDash, [28, 16, 22, 16, 20, 18, 16, 16]);

  wsDash.mergeCells('A1:H1');
  const dTitle = wsDash.getCell('A1');
  dTitle.value = 'DASHBOARD KEUANGAN, HPP & MARGIN PROFIT UMKM';
  dTitle.fill = solidFill(COLOR.emeraldPrimary);
  dTitle.font = makeFont({ size: 16, bold: true, color: COLOR.white });
  dTitle.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(1).height = 36;

  wsDash.mergeCells('A2:H2');
  const dSub = wsDash.getCell('A2');
  dSub.value = 'Ringkasan laba rugi & arus kas otomatis menggunakan SUMIF dan IF dari sheet Data_Latihan';
  dSub.fill = solidFill(COLOR.emeraldDeep);
  dSub.font = makeFont({ size: 10, italic: true, color: COLOR.mintTint });
  dSub.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(2).height = 20;

  wsDash.getRow(3).height = 12;
  wsDash.getRow(4).height = 20;
  wsDash.getRow(5).height = 32;

  applyKpiCard(wsDash, 1, 2, 4, 5, 'TOTAL PENJUALAN', 'SUMIF(Data_Latihan!D2:D25,"Penjualan",Data_Latihan!H2:H25)', totalSales, FMT_RP);
  applyKpiCard(wsDash, 3, 4, 4, 5, 'TOTAL HPP', 'SUMIF(Data_Latihan!D2:D25,"HPP",Data_Latihan!I2:I25)', totalHpp, FMT_RP);
  applyKpiCard(wsDash, 5, 6, 4, 5, 'BEBAN OPERASIONAL', 'SUMIF(Data_Latihan!D2:D25,"Operasional",Data_Latihan!I2:I25)', totalOps, FMT_RP);
  applyKpiCard(wsDash, 7, 8, 4, 5, 'LABA BERSIH', 'A5-C5-E5', netProfit, FMT_RP);

  wsDash.getRow(6).height = 14;
  wsDash.mergeCells('A7:C7');
  wsDash.getCell('A7').value = 'Ringkasan Laba Rugi & Margin';
  wsDash.getCell('A7').font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });
  wsDash.getRow(7).height = 22;

  const pHdr = wsDash.getRow(8);
  ['Komponen Keuangan', 'Tipe', 'Nilai / Rasio'].forEach((h, i) => {
    pHdr.getCell(i + 1).value = h;
  });
  styleTableHeader(wsDash, 8, 3, 24);

  const pnlRows: Array<[string, string, { formula: string; result: number | string }, string?]> = [
    ['Pendapatan Penjualan', 'Masuk', { formula: 'SUMIF(Data_Latihan!D2:D25,"Penjualan",Data_Latihan!H2:H25)', result: totalSales }, FMT_RP],
    ['Beban Pokok (HPP)', 'Keluar', { formula: 'SUMIF(Data_Latihan!D2:D25,"HPP",Data_Latihan!I2:I25)', result: totalHpp }, FMT_RP],
    ['Laba Kotor (Gross Profit)', 'Subtotal', { formula: 'C9-C10', result: grossProfit }, FMT_RP],
    ['Gross Margin %', 'Rasio', { formula: 'IF(C9>0,C11/C9,0)', result: grossProfit / totalSales }, FMT_PCT],
    ['Beban Operasional', 'Keluar', { formula: 'SUMIF(Data_Latihan!D2:D25,"Operasional",Data_Latihan!I2:I25)', result: totalOps }, FMT_RP],
    ['Laba Bersih (Net Profit)', 'Final', { formula: 'C11-C13', result: netProfit }, FMT_RP],
    ['Net Margin %', 'Rasio', { formula: 'IF(C9>0,C14/C9,0)', result: netProfit / totalSales }, FMT_PCT],
    ['Status Usaha', 'Indikator', { formula: 'IF(C14>0,"Profitable","Rugi")', result: netProfit > 0 ? 'Profitable' : 'Rugi' }],
  ];

  pnlRows.forEach((p, idx) => {
    const rNum = 9 + idx;
    const row = wsDash.getRow(rNum);
    row.height = 22;
    const isHighlight = p[1] === 'Subtotal' || p[1] === 'Final';
    const bg = isHighlight ? COLOR.mintSoft : idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    row.getCell(1).value = p[0];
    row.getCell(2).value = p[1];
    row.getCell(3).value = p[2];
    for (let c = 1; c <= 3; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({
        size: 10,
        bold: isHighlight || p[1] === 'Indikator',
        color: isHighlight ? COLOR.emeraldDeep : COLOR.textDark,
      });
      row.getCell(c).border = THIN_BORDER;
    }
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(3).alignment = makeAlign(p[1] === 'Indikator' ? 'center' : 'right');
    if (p[3]) row.getCell(3).numFmt = p[3];
    if (p[1] === 'Indikator') {
      row.getCell(3).fill = solidFill(netProfit > 0 ? COLOR.greenBg : COLOR.redBg);
      row.getCell(3).font = makeFont({
        size: 10,
        bold: true,
        color: netProfit > 0 ? COLOR.greenText : COLOR.redText,
      });
    }
  });
}

// =========================================================================
// 4. INVENTORY & REORDER ALERT (3 Sheets, 24 Mutation Rows + 8 Master SKU)
// =========================================================================
function buildInventoryWorkbook(wb: Workbook) {
  buildPanduanSheet(wb, {
    title: 'Inventory & Reorder Alert',
    subtitle: 'Pantau Mutasi Stok Masuk/Keluar & Peringatan Restock Otomatis',
    brief:
      'Gunakan template ini untuk mengontrol stok barang gudang dari 24 catatan mutasi masuk/keluar, mencari harga satuan otomatis dengan VLOOKUP, dan menandai barang yang sudah wajib di-restock.',
    skills: [
      { formula: '=SUMIFS(qty, sku, kriteria_sku, jenis, "Masuk/Keluar")', purpose: 'Menghitung total stok masuk dan keluar tiap SKU secara otomatis.' },
      { formula: '=VLOOKUP(sku, tabel_mutasi, 6, FALSE)', purpose: 'Mengambil harga satuan otomatis berdasarkan Kode_SKU (setara XLOOKUP di Excel 365).' },
      { formula: '=IF(Stok_Akhir<=Min_Stok,"Restock","Aman")', purpose: 'Memberi sinyal status stok otomatis agar tidak kehabisan barang.' },
      { formula: 'Rumus Saran Qty Reorder', purpose: 'Menghitung jumlah unit yang disarankan untuk dipesan ulang.' },
    ],
    checklist: [
      { step: 'Cek dropdown Jenis_Mutasi (Masuk/Keluar) pada sheet Data_Latihan.', sheet: 'Data_Latihan' },
      { step: 'Tambahkan 1 mutasi Keluar besar untuk SKU-01 dan cek status di Dashboard.', sheet: 'Data_Latihan' },
      { step: 'Pahami rumus SUMIFS & VLOOKUP pada tabel Monitoring Stok di Dashboard_Rekap.', sheet: 'Dashboard_Rekap' },
      { step: 'Review seluruh SKU berstatus "Restock" beserta Qty saran ordernya.', sheet: 'Dashboard_Rekap' },
    ],
    notes: [
      'Di Excel 365, rumus =VLOOKUP(A9,Data_Latihan!$C$2:$H$25,6,FALSE) dapat ditulis lebih ringkas dengan =XLOOKUP(A9,Data_Latihan!$C$2:$C$25,Data_Latihan!$H$2:$H$25).',
      'Status "Restock" muncul otomatis ketika Stok_Akhir kurang dari atau sama dengan Min_Stok.',
    ],
  });

  const skus = [
    { sku: 'SKU-01', name: 'Laptop Kerja 14"', start: 18, min: 10, price: 11500000 },
    { sku: 'SKU-02', name: 'Monitor IPS 27"', start: 14, min: 8, price: 3600000 },
    { sku: 'SKU-03', name: 'Keyboard Mekanis', start: 25, min: 12, price: 780000 },
    { sku: 'SKU-04', name: 'Mouse Wireless Pro', start: 30, min: 15, price: 420000 },
    { sku: 'SKU-05', name: 'Headset Noise Cancel', start: 12, min: 10, price: 1250000 },
    { sku: 'SKU-06', name: 'USB-C Hub 7-in-1', start: 22, min: 12, price: 540000 },
    { sku: 'SKU-07', name: 'Webcam Full HD', start: 15, min: 8, price: 680000 },
    { sku: 'SKU-08', name: 'SSD Eksternal 1TB', start: 16, min: 10, price: 1450000 },
  ];

  const mutations: Array<[number, string, string, string, string, number, string, number]> = [
    [1, '2026-03-01', 'SKU-01', 'Laptop Kerja 14"', 'Keluar', 6, 'PT Maju Jaya', 11500000],
    [2, '2026-03-02', 'SKU-02', 'Monitor IPS 27"', 'Keluar', 8, 'CV Sentosa', 3600000],
    [3, '2026-03-03', 'SKU-03', 'Keyboard Mekanis', 'Masuk', 10, 'Distributor Tech', 780000],
    [4, '2026-03-04', 'SKU-04', 'Mouse Wireless Pro', 'Keluar', 18, 'Toko Sinar Mas', 420000],
    [5, '2026-03-05', 'SKU-05', 'Headset Noise Cancel', 'Keluar', 5, 'PT Nusantara', 1250000],
    [6, '2026-03-06', 'SKU-06', 'USB-C Hub 7-in-1', 'Keluar', 14, 'Studio Kreatif', 540000],
    [7, '2026-03-07', 'SKU-07', 'Webcam Full HD', 'Masuk', 6, 'Distributor Tech', 680000],
    [8, '2026-03-08', 'SKU-08', 'SSD Eksternal 1TB', 'Keluar', 9, 'PT Global Data', 1450000],
    [9, '2026-03-09', 'SKU-01', 'Laptop Kerja 14"', 'Masuk', 4, 'Principal Indo', 11500000],
    [10, '2026-03-10', 'SKU-02', 'Monitor IPS 27"', 'Masuk', 5, 'Principal Indo', 3600000],
    [11, '2026-03-11', 'SKU-03', 'Keyboard Mekanis', 'Keluar', 12, 'E-Commerce Order', 780000],
    [12, '2026-03-12', 'SKU-04', 'Mouse Wireless Pro', 'Masuk', 8, 'Distributor Tech', 420000],
    [13, '2026-03-13', 'SKU-05', 'Headset Noise Cancel', 'Keluar', 3, 'Klien Korporat B', 1250000],
    [14, '2026-03-14', 'SKU-06', 'USB-C Hub 7-in-1', 'Masuk', 4, 'Principal Indo', 540000],
    [15, '2026-03-15', 'SKU-07', 'Webcam Full HD', 'Keluar', 9, 'Kampus Digital', 680000],
    [16, '2026-03-16', 'SKU-08', 'SSD Eksternal 1TB', 'Masuk', 2, 'Distributor Tech', 1450000],
    [17, '2026-03-17', 'SKU-01', 'Laptop Kerja 14"', 'Keluar', 5, 'Bank Daerah', 11500000],
    [18, '2026-03-18', 'SKU-02', 'Monitor IPS 27"', 'Keluar', 6, 'Startup FinTech', 3600000],
    [19, '2026-03-19', 'SKU-03', 'Keyboard Mekanis', 'Keluar', 4, 'Toko Sinar Mas', 780000],
    [20, '2026-03-20', 'SKU-04', 'Mouse Wireless Pro', 'Keluar', 10, 'E-Commerce Order', 420000],
    [21, '2026-03-21', 'SKU-05', 'Headset Noise Cancel', 'Masuk', 4, 'Distributor Tech', 1250000],
    [22, '2026-03-22', 'SKU-06', 'USB-C Hub 7-in-1', 'Keluar', 3, 'CV Sentosa', 540000],
    [23, '2026-03-23', 'SKU-07', 'Webcam Full HD', 'Keluar', 6, 'PT Maju Jaya', 680000],
    [24, '2026-03-24', 'SKU-08', 'SSD Eksternal 1TB', 'Keluar', 2, 'Studio Kreatif', 1450000],
  ];

  // Sheet 2: Data_Latihan
  const wsData = wb.addWorksheet('Data_Latihan', {
    properties: { tabColor: { argb: COLOR.emeraldDeep } },
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const headers = [
    'No',
    'Tanggal',
    'Kode_SKU',
    'Nama_Barang',
    'Jenis_Mutasi',
    'Qty_Mutasi',
    'Supplier_atau_Customer',
    'Harga_Satuan',
    'Nilai_Mutasi',
  ];
  wsData.addRow(headers);
  styleTableHeader(wsData, 1, headers.length);

  mutations.forEach((m, idx) => {
    const excelRow = idx + 2;
    const row = wsData.addRow([
      m[0],
      new Date(`${m[1]}T00:00:00Z`),
      m[2],
      m[3],
      m[4],
      m[5],
      m[6],
      m[7],
      { formula: `F${excelRow}*H${excelRow}`, result: m[5] * m[7] },
    ]);
    row.height = 20;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    for (let c = 1; c <= 9; c++) {
      const cell = row.getCell(c);
      cell.fill = solidFill(bg);
      cell.font = makeFont({ size: 10 });
      cell.border = THIN_BORDER;
    }
    row.getCell(1).alignment = makeAlign('center');
    row.getCell(2).numFmt = FMT_DATE;
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(3).alignment = makeAlign('center');
    row.getCell(5).alignment = makeAlign('center');
    row.getCell(5).dataValidation = {
      type: 'list',
      allowBlank: false,
      formulae: ['"Masuk,Keluar"'],
    };
    row.getCell(5).fill = solidFill(m[4] === 'Masuk' ? COLOR.greenBg : COLOR.amberBg);
    row.getCell(5).font = makeFont({
      size: 9.5,
      bold: true,
      color: m[4] === 'Masuk' ? COLOR.greenText : COLOR.amberText,
    });
    row.getCell(6).alignment = makeAlign('center');
    row.getCell(8).numFmt = FMT_RP;
    row.getCell(8).alignment = makeAlign('right');
    row.getCell(9).numFmt = FMT_RP;
    row.getCell(9).alignment = makeAlign('right');
  });

  wsData.autoFilter = 'A1:I25';
  autoFitColumns(wsData, 10, 28);

  // Sheet 3: Dashboard_Rekap
  const wsDash = wb.addWorksheet('Dashboard_Rekap', {
    properties: { tabColor: { argb: COLOR.emeraldForest } },
    views: [{ showGridLines: false }],
  });

  setColWidths(wsDash, [12, 22, 12, 12, 12, 12, 11, 16, 18, 13, 14]);

  wsDash.mergeCells('A1:K1');
  const dTitle = wsDash.getCell('A1');
  dTitle.value = 'DASHBOARD INVENTORY & REORDER ALERT OTOMATIS';
  dTitle.fill = solidFill(COLOR.emeraldPrimary);
  dTitle.font = makeFont({ size: 16, bold: true, color: COLOR.white });
  dTitle.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(1).height = 36;

  wsDash.mergeCells('A2:K2');
  const dSub = wsDash.getCell('A2');
  dSub.value = 'Pantau stok akhir & status restock otomatis menggunakan SUMIFS, VLOOKUP, dan IF';
  dSub.fill = solidFill(COLOR.emeraldDeep);
  dSub.font = makeFont({ size: 10, italic: true, color: COLOR.mintTint });
  dSub.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(2).height = 20;

  wsDash.getRow(3).height = 12;
  wsDash.getRow(4).height = 20;
  wsDash.getRow(5).height = 32;

  let amanCount = 0;
  let restockCount = 0;
  let totalStockValue = 0;

  const computedSkus = skus.map((s) => {
    const masuk = mutations
      .filter((m) => m[2] === s.sku && m[4] === 'Masuk')
      .reduce((acc, m) => acc + m[5], 0);
    const keluar = mutations
      .filter((m) => m[2] === s.sku && m[4] === 'Keluar')
      .reduce((acc, m) => acc + m[5], 0);
    const stokAkhir = s.start + masuk - keluar;
    const nilai = stokAkhir * s.price;
    const status = stokAkhir <= s.min ? 'Restock' : 'Aman';
    const reorderQty = stokAkhir <= s.min ? s.min * 2 - stokAkhir : 0;
    if (status === 'Aman') amanCount++;
    else restockCount++;
    totalStockValue += nilai;
    return { ...s, masuk, keluar, stokAkhir, nilai, status, reorderQty };
  });

  applyKpiCard(wsDash, 1, 2, 4, 5, 'TOTAL SKU', 'COUNTA(A9:A16)', skus.length, FMT_INT);
  applyKpiCard(wsDash, 3, 5, 4, 5, 'SKU AMAN', 'COUNTIF(J9:J16,"Aman")', amanCount, FMT_INT);
  applyKpiCard(wsDash, 6, 8, 4, 5, 'PERLU RESTOCK', 'COUNTIF(J9:J16,"Restock")', restockCount, FMT_INT);
  applyKpiCard(wsDash, 9, 11, 4, 5, 'TOTAL NILAI STOK', 'SUM(I9:I16)', totalStockValue, FMT_RP);

  wsDash.getRow(6).height = 14;
  wsDash.mergeCells('A7:K7');
  wsDash.getCell('A7').value = 'Monitoring Stok Akhir & Peringatan Restock';
  wsDash.getCell('A7').font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });
  wsDash.getRow(7).height = 22;

  const hdr = wsDash.getRow(8);
  [
    'Kode_SKU',
    'Nama_Barang',
    'Stok_Awal',
    'Masuk',
    'Keluar',
    'Stok_Akhir',
    'Min_Stok',
    'Harga_Satuan',
    'Nilai_Stok',
    'Status',
    'Saran Order',
  ].forEach((h, i) => {
    hdr.getCell(i + 1).value = h;
  });
  styleTableHeader(wsDash, 8, 11, 26);

  computedSkus.forEach((s, idx) => {
    const rNum = 9 + idx;
    const row = wsDash.getRow(rNum);
    row.height = 22;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;

    row.getCell(1).value = s.sku;
    row.getCell(2).value = s.name;
    row.getCell(3).value = s.start;
    row.getCell(4).value = {
      formula: `SUMIFS(Data_Latihan!$F$2:$F$25,Data_Latihan!$C$2:$C$25,A${rNum},Data_Latihan!$E$2:$E$25,"Masuk")`,
      result: s.masuk,
    };
    row.getCell(5).value = {
      formula: `SUMIFS(Data_Latihan!$F$2:$F$25,Data_Latihan!$C$2:$C$25,A${rNum},Data_Latihan!$E$2:$E$25,"Keluar")`,
      result: s.keluar,
    };
    row.getCell(6).value = { formula: `C${rNum}+D${rNum}-E${rNum}`, result: s.stokAkhir };
    row.getCell(7).value = s.min;
    row.getCell(8).value = {
      formula: `VLOOKUP(A${rNum},Data_Latihan!$C$2:$H$25,6,FALSE)`,
      result: s.price,
    };
    row.getCell(9).value = { formula: `F${rNum}*H${rNum}`, result: s.nilai };
    row.getCell(10).value = { formula: `IF(F${rNum}<=G${rNum},"Restock","Aman")`, result: s.status };
    row.getCell(11).value = { formula: `IF(F${rNum}<=G${rNum},G${rNum}*2-F${rNum},0)`, result: s.reorderQty };

    for (let c = 1; c <= 11; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({ size: 10 });
      row.getCell(c).border = THIN_BORDER;
    }
    row.getCell(1).alignment = makeAlign('center');
    [3, 4, 5, 6, 7, 11].forEach((c) => {
      row.getCell(c).alignment = makeAlign('center');
      row.getCell(c).numFmt = FMT_INT;
    });
    row.getCell(8).alignment = makeAlign('right');
    row.getCell(8).numFmt = FMT_RP;
    row.getCell(9).alignment = makeAlign('right');
    row.getCell(9).numFmt = FMT_RP;
    row.getCell(10).alignment = makeAlign('center');
    row.getCell(10).fill = solidFill(s.status === 'Aman' ? COLOR.greenBg : COLOR.redBg);
    row.getCell(10).font = makeFont({
      size: 9.5,
      bold: true,
      color: s.status === 'Aman' ? COLOR.greenText : COLOR.redText,
    });
  });

  const totRow = wsDash.getRow(17);
  totRow.height = 24;
  totRow.getCell(1).value = 'TOTAL';
  totRow.getCell(6).value = {
    formula: 'SUM(F9:F16)',
    result: computedSkus.reduce((a, b) => a + b.stokAkhir, 0),
  };
  totRow.getCell(9).value = { formula: 'SUM(I9:I16)', result: totalStockValue };
  totRow.getCell(11).value = {
    formula: 'SUM(K9:K16)',
    result: computedSkus.reduce((a, b) => a + b.reorderQty, 0),
  };
  for (let c = 1; c <= 11; c++) {
    totRow.getCell(c).fill = solidFill(COLOR.mintSoft);
    totRow.getCell(c).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    totRow.getCell(c).border = TOTAL_BORDER;
  }
  totRow.getCell(6).alignment = makeAlign('center');
  totRow.getCell(9).alignment = makeAlign('right');
  totRow.getCell(9).numFmt = FMT_RP;
  totRow.getCell(11).alignment = makeAlign('center');
}

// =========================================================================
// 5. REKAP NILAI & IPK MAHASISWA (3 Sheets, 8 Courses + SUMPRODUCT & IFS)
// =========================================================================
function buildRekapNilaiIpkWorkbook(wb: Workbook) {
  buildPanduanSheet(wb, {
    title: 'Rekap Nilai & IPK Mahasiswa',
    subtitle: 'Perhitungan Nilai Akhir Terbobot, Grade Otomatis (IFS), & IPK Semester (SUMPRODUCT)',
    brief:
      'Template akademik siap pakai untuk mahasiswa menghitung nilai akhir berdasarkan bobot Tugas (25%), UTS (35%), dan UAS (40%), mengonversi grade huruf A–E otomatis, serta menghitung IPK tertimbang berdasarkan SKS.',
    skills: [
      { formula: '=E2*0.25+F2*0.35+G2*0.4', purpose: 'Menghitung Nilai Akhir berbobot dari komponen Tugas, UTS, dan UAS.' },
      { formula: '=IFS(H2>=85,"A",H2>=75,"B",...)', purpose: 'Konversi otomatis nilai angka ke grade huruf A, B, C, D, atau E.' },
      { formula: '=SUMPRODUCT(D2:D9,J2:J9)/SUM(D2:D9)', purpose: 'Menghitung IPK tertimbang berdasarkan jumlah SKS setiap mata kuliah.' },
      { formula: '=AVERAGE, MIN, MAX, COUNTIF', purpose: 'Menyusun statistik nilai dan ringkasan distribusi grade di dashboard.' },
    ],
    checklist: [
      { step: 'Ubah salah satu nilai Tugas/UTS/UAS di Data_Latihan untuk melihat grade berubah otomatis.', sheet: 'Data_Latihan' },
      { step: 'Perhatikan rumus IFS pada kolom Grade dan Bobot_Angka.', sheet: 'Data_Latihan' },
      { step: 'Pelajari rumus SUMPRODUCT untuk menghitung IPK tertimbang di Dashboard_Rekap.', sheet: 'Dashboard_Rekap' },
      { step: 'Ganti daftar mata kuliah dengan jadwal semestermu sendiri.', sheet: 'Semua Sheet' },
    ],
    notes: [
      'Bobot standar pada template ini: Tugas 25%, UTS 35%, UAS 40% (bisa disesuaikan di rumus).',
      'Rumus IFS memerlukan Excel 2019 / Microsoft 365 / Google Sheets.',
    ],
  });

  // [Kode_MK, Mata_Kuliah, Semester, SKS, Tugas, UTS, UAS]
  const courses: Array<[string, string, number, number, number, number, number]> = [
    ['MK-101', 'Algoritma & Pemrograman', 3, 4, 88, 84, 86],
    ['MK-102', 'Statistika Deskriptif', 3, 3, 82, 78, 80],
    ['MK-103', 'Akuntansi Dasar', 3, 3, 90, 86, 88],
    ['MK-104', 'Bahasa Inggris Akademik', 3, 2, 92, 88, 90],
    ['MK-105', 'Kewirausahaan Digital', 3, 2, 85, 80, 82],
    ['MK-106', 'Metode Penelitian', 3, 3, 76, 72, 74],
    ['MK-107', 'Manajemen Proyek', 3, 3, 84, 82, 86],
    ['MK-108', 'Basis Data Terapan', 3, 4, 80, 76, 78],
  ];

  const getGrade = (score: number): { grade: string; bobot: number } => {
    if (score >= 85) return { grade: 'A', bobot: 4 };
    if (score >= 75) return { grade: 'B', bobot: 3 };
    if (score >= 65) return { grade: 'C', bobot: 2 };
    if (score >= 50) return { grade: 'D', bobot: 1 };
    return { grade: 'E', bobot: 0 };
  };

  const wsData = wb.addWorksheet('Data_Latihan', {
    properties: { tabColor: { argb: COLOR.emeraldDeep } },
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const headers = [
    'Kode_MK',
    'Mata_Kuliah',
    'Semester',
    'SKS',
    'Tugas (25%)',
    'UTS (35%)',
    'UAS (40%)',
    'Nilai_Akhir',
    'Grade',
    'Bobot',
    'Mutu (SKS×Bobot)',
  ];
  wsData.addRow(headers);
  styleTableHeader(wsData, 1, headers.length);

  let totalSks = 0;
  let totalMutu = 0;
  let sumScore = 0;
  const gradeCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };

  courses.forEach((c, idx) => {
    const r = idx + 2;
    const score = Number((c[4] * 0.25 + c[5] * 0.35 + c[6] * 0.4).toFixed(2));
    const { grade, bobot } = getGrade(score);
    const mutu = c[3] * bobot;

    totalSks += c[3];
    totalMutu += mutu;
    sumScore += score;
    gradeCounts[grade] = (gradeCounts[grade] ?? 0) + 1;

    const row = wsData.addRow([
      c[0],
      c[1],
      c[2],
      c[3],
      c[4],
      c[5],
      c[6],
      { formula: `ROUND(E${r}*0.25+F${r}*0.35+G${r}*0.4,1)`, result: score },
      { formula: `IFS(H${r}>=85,"A",H${r}>=75,"B",H${r}>=65,"C",H${r}>=50,"D",TRUE,"E")`, result: grade },
      { formula: `IFS(I${r}="A",4,I${r}="B",3,I${r}="C",2,I${r}="D",1,TRUE,0)`, result: bobot },
      { formula: `D${r}*J${r}`, result: mutu },
    ]);
    row.height = 22;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    for (let col = 1; col <= 11; col++) {
      const cell = row.getCell(col);
      cell.fill = solidFill(bg);
      cell.font = makeFont({ size: 10 });
      cell.border = THIN_BORDER;
    }
    [1, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((col) => {
      row.getCell(col).alignment = makeAlign('center');
    });
    row.getCell(8).numFmt = '0.0';
    row.getCell(8).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    row.getCell(9).fill = solidFill(grade === 'A' ? COLOR.greenBg : COLOR.mintSoft);
    row.getCell(9).font = makeFont({
      size: 10,
      bold: true,
      color: grade === 'A' ? COLOR.greenText : COLOR.emeraldDeep,
    });
  });

  const totRow = wsData.addRow([
    '',
    'TOTAL / RATA-RATA',
    '',
    { formula: 'SUM(D2:D9)', result: totalSks },
    { formula: 'AVERAGE(E2:E9)', result: courses.reduce((s, c) => s + c[4], 0) / courses.length },
    { formula: 'AVERAGE(F2:F9)', result: courses.reduce((s, c) => s + c[5], 0) / courses.length },
    { formula: 'AVERAGE(G2:G9)', result: courses.reduce((s, c) => s + c[6], 0) / courses.length },
    { formula: 'AVERAGE(H2:H9)', result: sumScore / courses.length },
    '-',
    '-',
    { formula: 'SUM(K2:K9)', result: totalMutu },
  ]);
  totRow.height = 24;
  for (let col = 1; col <= 11; col++) {
    const cell = totRow.getCell(col);
    cell.fill = solidFill(COLOR.mintSoft);
    cell.font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    cell.border = TOTAL_BORDER;
    if (col !== 2) cell.alignment = makeAlign('center');
  }
  [5, 6, 7, 8].forEach((col) => {
    totRow.getCell(col).numFmt = '0.0';
  });
  autoFitColumns(wsData, 10, 30);

  // Sheet 3: Dashboard_Rekap
  const wsDash = wb.addWorksheet('Dashboard_Rekap', {
    properties: { tabColor: { argb: COLOR.emeraldForest } },
    views: [{ showGridLines: false }],
  });
  setColWidths(wsDash, [22, 16, 18, 16, 20, 16]);

  wsDash.mergeCells('A1:F1');
  const title = wsDash.getCell('A1');
  title.value = 'DASHBOARD AKADEMIK  •  REKAP NILAI & IPK SEMESTER';
  title.fill = solidFill(COLOR.emeraldPrimary);
  title.font = makeFont({ size: 15, bold: true, color: COLOR.white });
  title.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(1).height = 34;

  wsDash.mergeCells('A2:F2');
  const sub = wsDash.getCell('A2');
  sub.value = 'IPK dihitung otomatis memakai rumus SUMPRODUCT(SKS, Bobot) / SUM(SKS)';
  sub.fill = solidFill(COLOR.emeraldDeep);
  sub.font = makeFont({ size: 10, italic: true, color: COLOR.mintTint });
  sub.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(2).height = 20;

  wsDash.getRow(3).height = 12;
  wsDash.getRow(4).height = 20;
  wsDash.getRow(5).height = 32;

  const ipkVal = Number((totalMutu / totalSks).toFixed(2));
  const predikat = ipkVal >= 3.51 ? 'Cum Laude' : ipkVal >= 3.0 ? 'Sangat Memuaskan' : 'Memuaskan';
  applyKpiCard(wsDash, 1, 2, 4, 5, 'TOTAL SKS', 'SUM(Data_Latihan!D2:D9)', totalSks, FMT_INT);
  applyKpiCard(wsDash, 3, 4, 4, 5, 'IPK SEMESTER', 'SUMPRODUCT(Data_Latihan!D2:D9,Data_Latihan!J2:J9)/SUM(Data_Latihan!D2:D9)', ipkVal, '0.00');
  applyKpiCard(wsDash, 5, 6, 4, 5, 'PREDIKAT', 'IFS(C5>=3.51,"Cum Laude",C5>=3,"Sangat Memuaskan",TRUE,"Memuaskan")', predikat);

  wsDash.getRow(6).height = 14;
  wsDash.mergeCells('A7:D7');
  wsDash.getCell('A7').value = 'Distribusi Grade Mata Kuliah';
  wsDash.getCell('A7').font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });

  const hdr = wsDash.getRow(8);
  ['Grade', 'Bobot Angka', 'Jumlah MK', 'Persentase %'].forEach((h, i) => {
    hdr.getCell(i + 1).value = h;
  });
  styleTableHeader(wsDash, 8, 4, 24);

  const gradeList: Array<[string, number]> = [
    ['A', 4],
    ['B', 3],
    ['C', 2],
    ['D', 1],
    ['E', 0],
  ];
  gradeList.forEach(([g, b], idx) => {
    const r = 9 + idx;
    const cnt = gradeCounts[g] ?? 0;
    const row = wsDash.getRow(r);
    row.height = 22;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    row.getCell(1).value = g;
    row.getCell(2).value = b;
    row.getCell(3).value = { formula: `COUNTIF(Data_Latihan!$I$2:$I$9,A${r})`, result: cnt };
    row.getCell(4).value = { formula: `C${r}/$C$14`, result: cnt / courses.length };
    for (let c = 1; c <= 4; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({ size: 10 });
      row.getCell(c).border = THIN_BORDER;
      row.getCell(c).alignment = makeAlign('center');
    }
    row.getCell(4).numFmt = FMT_PCT;
  });

  const gTot = wsDash.getRow(14);
  gTot.height = 24;
  gTot.getCell(1).value = 'TOTAL';
  gTot.getCell(2).value = '-';
  gTot.getCell(3).value = { formula: 'SUM(C9:C13)', result: courses.length };
  gTot.getCell(4).value = { formula: 'SUM(D9:D13)', result: 1 };
  for (let c = 1; c <= 4; c++) {
    gTot.getCell(c).fill = solidFill(COLOR.mintSoft);
    gTot.getCell(c).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
    gTot.getCell(c).border = TOTAL_BORDER;
    gTot.getCell(c).alignment = makeAlign('center');
  }
  gTot.getCell(4).numFmt = FMT_PCT;
}

// =========================================================================
// 6. OLAH DATA KUESIONER SKRIPSI (3 Sheets, 25 Respondents Likert 1–5)
// =========================================================================
function buildOlahKuesionerWorkbook(wb: Workbook) {
  buildPanduanSheet(wb, {
    title: 'Olah Data Kuesioner Skripsi',
    subtitle: 'Statistik Deskriptif Skala Likert 1–5 & Distribusi Jawaban Responden',
    brief:
      'Template olah data survei penelitian berisi 25 responden dengan 5 item pernyataan skala Likert (1 = Sangat Tidak Setuju s.d. 5 = Sangat Setuju). Siap dipakai untuk tabel statistik deskriptif di Bab 4 skripsi.',
    skills: [
      { formula: '=AVERAGE(range) & MEDIAN(range)', purpose: 'Menghitung rata-rata dan nilai tengah tiap item kuesioner.' },
      { formula: '=MIN, MAX, STDEV.S', purpose: 'Mengukur rentang dan sebaran skor responden secara akurat.' },
      { formula: '=COUNTIF(range, 1..5)', purpose: 'Menyusun tabel distribusi frekuensi setiap jawaban Likert.' },
      { formula: '=COUNTIF(range, ">=4") / COUNT(range)', purpose: 'Menghitung persentase responden Setuju & Sangat Setuju.' },
    ],
    checklist: [
      { step: 'Cek skor Likert P1–P5 dan dropdown validasi (1–5) di Data_Latihan.', sheet: 'Data_Latihan' },
      { step: 'Ganti jawaban responden dengan hasil ekspor Google Form milikmu.', sheet: 'Data_Latihan' },
      { step: 'Tinjau tabel Statistik Deskriptif (Mean, Median, SD) di Dashboard_Rekap.', sheet: 'Dashboard_Rekap' },
      { step: 'Cek % Setuju (Skor ≥ 4) sebagai indikator persetujuan responden.', sheet: 'Dashboard_Rekap' },
    ],
    notes: [
      'Gunakan nilai Total_Skor di kolom I untuk uji korelasi atau rekap variabel penelitian.',
      'Semua sel tabel Dashboard_Rekap terhubung otomatis dengan rumus hidup Excel.',
    ],
  });

  // [ID, Kota, Gender, Usia, P1, P2, P3, P4, P5]
  const respRows: Array<[string, string, string, number, number, number, number, number, number]> = [
    ['R-01', 'Bandung', 'P', 21, 5, 4, 5, 4, 5],
    ['R-02', 'Jakarta', 'L', 22, 4, 4, 4, 3, 4],
    ['R-03', 'Surabaya', 'P', 20, 4, 5, 4, 4, 5],
    ['R-04', 'Yogyakarta', 'L', 23, 3, 4, 4, 3, 4],
    ['R-05', 'Medan', 'P', 21, 5, 5, 5, 4, 5],
    ['R-06', 'Bandung', 'L', 22, 4, 3, 4, 4, 3],
    ['R-07', 'Jakarta', 'P', 24, 5, 4, 4, 5, 4],
    ['R-08', 'Surabaya', 'L', 21, 3, 3, 4, 3, 3],
    ['R-09', 'Yogyakarta', 'P', 20, 4, 5, 5, 4, 5],
    ['R-10', 'Bandung', 'L', 22, 5, 4, 4, 4, 4],
    ['R-11', 'Jakarta', 'P', 23, 4, 4, 3, 4, 4],
    ['R-12', 'Medan', 'L', 21, 2, 3, 3, 2, 3],
    ['R-13', 'Surabaya', 'P', 22, 5, 5, 4, 5, 5],
    ['R-14', 'Yogyakarta', 'L', 20, 4, 4, 5, 4, 4],
    ['R-15', 'Bandung', 'P', 21, 4, 5, 4, 4, 5],
    ['R-16', 'Jakarta', 'L', 23, 5, 4, 5, 5, 4],
    ['R-17', 'Medan', 'P', 22, 3, 4, 3, 3, 4],
    ['R-18', 'Surabaya', 'L', 24, 4, 4, 4, 4, 4],
    ['R-19', 'Yogyakarta', 'P', 21, 5, 5, 5, 4, 5],
    ['R-20', 'Bandung', 'L', 20, 4, 3, 4, 3, 4],
    ['R-21', 'Jakarta', 'P', 22, 5, 4, 4, 5, 5],
    ['R-22', 'Surabaya', 'L', 21, 4, 4, 5, 4, 4],
    ['R-23', 'Medan', 'P', 23, 3, 4, 4, 3, 3],
    ['R-24', 'Yogyakarta', 'L', 22, 5, 5, 4, 4, 5],
    ['R-25', 'Bandung', 'P', 21, 4, 4, 4, 4, 4],
  ];

  const wsData = wb.addWorksheet('Data_Latihan', {
    properties: { tabColor: { argb: COLOR.emeraldDeep } },
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  const headers = ['ID_Resp', 'Kota', 'L/P', 'Usia', 'P1_Kemudahan', 'P2_Manfaat', 'P3_Kecepatan', 'P4_Kepuasan', 'P5_Rekomendasi', 'Total_Skor'];
  wsData.addRow(headers);
  styleTableHeader(wsData, 1, headers.length);

  respRows.forEach((r, idx) => {
    const excelRow = idx + 2;
    const tot = r[4] + r[5] + r[6] + r[7] + r[8];
    const row = wsData.addRow([
      ...r,
      { formula: `SUM(E${excelRow}:I${excelRow})`, result: tot },
    ]);
    row.height = 20;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    for (let c = 1; c <= 10; c++) {
      const cell = row.getCell(c);
      cell.fill = solidFill(bg);
      cell.font = makeFont({ size: 10 });
      cell.border = THIN_BORDER;
      if (c !== 2) cell.alignment = makeAlign('center');
    }
    for (let c = 5; c <= 9; c++) {
      row.getCell(c).dataValidation = {
        type: 'list',
        allowBlank: false,
        formulae: ['"1,2,3,4,5"'],
      };
    }
    row.getCell(10).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
  });
  wsData.autoFilter = 'A1:J26';
  autoFitColumns(wsData, 8, 22);

  // Sheet 3: Dashboard_Rekap
  const wsDash = wb.addWorksheet('Dashboard_Rekap', {
    properties: { tabColor: { argb: COLOR.emeraldForest } },
    views: [{ showGridLines: false }],
  });
  setColWidths(wsDash, [22, 12, 12, 10, 10, 12, 14, 18]);

  wsDash.mergeCells('A1:H1');
  const title = wsDash.getCell('A1');
  title.value = 'RINGKASAN STATISTIK DESKRIPTIF  •  KUESIONER SKRIPSI';
  title.fill = solidFill(COLOR.emeraldPrimary);
  title.font = makeFont({ size: 15, bold: true, color: COLOR.white });
  title.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(1).height = 34;

  wsDash.mergeCells('A2:H2');
  const sub = wsDash.getCell('A2');
  sub.value = 'Otomatis menghitung Mean, Median, Min, Max, Standar Deviasi, dan % Setuju (Skor ≥ 4)';
  sub.fill = solidFill(COLOR.emeraldDeep);
  sub.font = makeFont({ size: 10, italic: true, color: COLOR.mintTint });
  sub.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(2).height = 20;

  wsDash.getRow(3).height = 12;
  wsDash.getRow(4).height = 20;
  wsDash.getRow(5).height = 32;

  const allScores = respRows.flatMap((r) => [r[4], r[5], r[6], r[7], r[8]]);
  const meanAll = allScores.reduce((a, b) => a + b, 0) / allScores.length;
  const agreeAll = allScores.filter((v) => v >= 4).length / allScores.length;
  applyKpiCard(wsDash, 1, 2, 4, 5, 'JUMLAH RESPONDEN', 'COUNTA(Data_Latihan!A2:A26)', respRows.length, FMT_INT);
  applyKpiCard(wsDash, 3, 4, 4, 5, 'MEAN KESELURUHAN', 'AVERAGE(Data_Latihan!E2:I26)', meanAll, '0.00');
  applyKpiCard(wsDash, 5, 6, 4, 5, '% SETUJU (≥4)', 'COUNTIF(Data_Latihan!E2:I26,">=4")/COUNT(Data_Latihan!E2:I26)', agreeAll, FMT_PCT);
  applyKpiCard(wsDash, 7, 8, 4, 5, 'RATA TOTAL SKOR', 'AVERAGE(Data_Latihan!J2:J26)', meanAll * 5, '0.00');

  wsDash.getRow(6).height = 14;
  wsDash.mergeCells('A7:H7');
  wsDash.getCell('A7').value = 'Tabel Statistik per Item Pertanyaan (Likert 1–5)';
  wsDash.getCell('A7').font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });

  const hdr = wsDash.getRow(8);
  ['Indikator', 'Mean', 'Median', 'Min', 'Max', 'Std Dev', 'Jml Setuju', '% Setuju (≥4)'].forEach((h, i) => {
    hdr.getCell(i + 1).value = h;
  });
  styleTableHeader(wsDash, 8, 8, 26);

  const items: Array<[string, string, number]> = [
    ['P1 · Kemudahan', 'E', 4],
    ['P2 · Manfaat', 'F', 5],
    ['P3 · Kecepatan', 'G', 6],
    ['P4 · Kepuasan', 'H', 7],
    ['P5 · Rekomendasi', 'I', 8],
  ];

  const calcMedian = (nums: number[]) => {
    const s = [...nums].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 === 0 ? (s[m - 1] + s[m]) / 2 : s[m];
  };
  const calcStdDev = (nums: number[], mean: number) => {
    const v = nums.reduce((acc, x) => acc + (x - mean) ** 2, 0) / (nums.length - 1);
    return Math.sqrt(v);
  };

  items.forEach(([label, col, idx], i) => {
    const r = 9 + i;
    const vals = respRows.map((row) => row[idx] as number);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const med = calcMedian(vals);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const sd = calcStdDev(vals, mean);
    const cntAgree = vals.filter((v) => v >= 4).length;

    const row = wsDash.getRow(r);
    row.height = 22;
    const bg = i % 2 === 0 ? COLOR.white : COLOR.zebra;
    row.getCell(1).value = label;
    row.getCell(2).value = { formula: `AVERAGE(Data_Latihan!$${col}$2:$${col}$26)`, result: mean };
    row.getCell(3).value = { formula: `MEDIAN(Data_Latihan!$${col}$2:$${col}$26)`, result: med };
    row.getCell(4).value = { formula: `MIN(Data_Latihan!$${col}$2:$${col}$26)`, result: min };
    row.getCell(5).value = { formula: `MAX(Data_Latihan!$${col}$2:$${col}$26)`, result: max };
    row.getCell(6).value = { formula: `STDEV.S(Data_Latihan!$${col}$2:$${col}$26)`, result: sd };
    row.getCell(7).value = { formula: `COUNTIF(Data_Latihan!$${col}$2:$${col}$26,">=4")`, result: cntAgree };
    row.getCell(8).value = { formula: `G${r}/COUNT(Data_Latihan!$${col}$2:$${col}$26)`, result: cntAgree / vals.length };

    for (let c = 1; c <= 8; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({ size: 10 });
      row.getCell(c).border = THIN_BORDER;
      if (c > 1) row.getCell(c).alignment = makeAlign('center');
    }
    row.getCell(2).numFmt = '0.00';
    row.getCell(3).numFmt = '0.0';
    row.getCell(6).numFmt = '0.00';
    row.getCell(8).numFmt = FMT_PCT;
    row.getCell(8).font = makeFont({ size: 10, bold: true, color: COLOR.emeraldDeep });
  });
}

// =========================================================================
// 7. BUDGET BULANAN & TABUNGAN (3 Sheets, 22 Personal Finance Rows)
// =========================================================================
function buildBudgetBulananWorkbook(wb: Workbook) {
  buildPanduanSheet(wb, {
    title: 'Budget Bulanan & Tabungan',
    subtitle: 'Perencana Keuangan Pribadi Ramah Pemula (Metode 50/30/20)',
    brief:
      'Template pencatatan keuangan bulanan sederhana dalam Rupiah. Memisahkan otomatis Pemasukan, Kebutuhan Pokok, Keinginan, dan Tabungan sehingga kamu tahu langsung apakah budget bulan ini masih Aman.',
    skills: [
      { formula: '=SUMIF(range, kriteria, sum_range)', purpose: 'Menjumlahkan otomatis total tiap kategori Pemasukan, Kebutuhan, Keinginan, dan Tabungan.' },
      { formula: '=IF(kondisi, "Aman", "Perhatikan")', purpose: 'Memberi tanda peringatan otomatis jika pengeluaran melebihi pemasukan.' },
      { formula: 'Persentase Rasio %', purpose: 'Membandingkan proporsi belanja terhadap aturan 50% Kebutuhan, 30% Keinginan, 20% Tabungan.' },
      { formula: 'Data Validation (Dropdown)', purpose: 'Mencegah salah ketik kategori saat mencatat pengeluaran harian.' },
    ],
    checklist: [
      { step: 'Coba ubah nominal pemasukan atau pengeluaran di Data_Latihan.', sheet: 'Data_Latihan' },
      { step: 'Pilih kategori memakai dropdown agar SUMIF di dashboard tetap akurat.', sheet: 'Data_Latihan' },
      { step: 'Cek sisa saldo dan rasio tabungan % di Dashboard_Rekap.', sheet: 'Dashboard_Rekap' },
      { step: 'Gunakan setiap bulan sebagai catatan keuangan pribadimu.', sheet: 'Semua Sheet' },
    ],
    notes: [
      'Kategori valid: Pemasukan, Kebutuhan, Keinginan, dan Tabungan.',
      'Semua rumus memakai tanda dasar (+, -, SUM, SUMIF, IF) yang mudah dipelajari pemula.',
    ],
  });

  const budgetRows: Array<[number, string, string, string, number]> = [
    [1, '2026-03-01', 'Pemasukan', 'Gaji / Uang Bulanan', 6500000],
    [2, '2026-03-01', 'Pemasukan', 'Proyek Freelance Ringan', 850000],
    [3, '2026-03-02', 'Tabungan', 'Setor Dana Darurat', 1000000],
    [4, '2026-03-02', 'Tabungan', 'Reksa Dana Pasar Uang', 500000],
    [5, '2026-03-03', 'Kebutuhan', 'Sewa Kost / Kontrakan', 1400000],
    [6, '2026-03-04', 'Kebutuhan', 'Listrik & Air', 220000],
    [7, '2026-03-05', 'Kebutuhan', 'Paket Internet & Kuota', 180000],
    [8, '2026-03-06', 'Kebutuhan', 'Belanja Dapur & Gas', 480000],
    [9, '2026-03-07', 'Kebutuhan', 'Bensin / Transportasi', 350000],
    [10, '2026-03-09', 'Keinginan', 'Nongkrong & Kopi Akhir Pekan', 185000],
    [11, '2026-03-11', 'Kebutuhan', 'Makan Siang Hari Kerja', 540000],
    [12, '2026-03-12', 'Keinginan', 'Langganan Streaming Musik & Film', 110000],
    [13, '2026-03-14', 'Keinginan', 'Belanja Baju / Kebutuhan Pribadi', 320000],
    [14, '2026-03-15', 'Kebutuhan', 'Kebutuhan Mandi & Kebersihan', 165000],
    [15, '2026-03-17', 'Keinginan', 'Makan di Luar Bersama Teman', 240000],
    [16, '2026-03-19', 'Kebutuhan', 'Laundry Bulanan', 120000],
    [17, '2026-03-21', 'Keinginan', 'Beli Buku & Alat Tulis', 145000],
    [18, '2026-03-23', 'Kebutuhan', 'Belanja Mingguan Buah & Sayur', 210000],
    [19, '2026-03-25', 'Keinginan', 'Jajan Sore & Camilan', 135000],
    [20, '2026-03-26', 'Kebutuhan', 'Pulsa Cadangan & Obat Ringan', 95000],
    [21, '2026-03-28', 'Keinginan', 'Nonton Bioskop', 115000],
    [22, '2026-03-30', 'Tabungan', 'Celengan Target Liburan', 250000],
  ];

  const wsData = wb.addWorksheet('Data_Latihan', {
    properties: { tabColor: { argb: COLOR.emeraldDeep } },
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  const headers = ['No', 'Tanggal', 'Kategori', 'Keterangan', 'Nominal (Rp)'];
  wsData.addRow(headers);
  styleTableHeader(wsData, 1, headers.length);

  budgetRows.forEach((r, idx) => {
    const row = wsData.addRow([
      r[0],
      new Date(`${r[1]}T00:00:00Z`),
      r[2],
      r[3],
      r[4],
    ]);
    row.height = 20;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    for (let c = 1; c <= 5; c++) {
      const cell = row.getCell(c);
      cell.fill = solidFill(bg);
      cell.font = makeFont({ size: 10 });
      cell.border = THIN_BORDER;
    }
    row.getCell(1).alignment = makeAlign('center');
    row.getCell(2).numFmt = FMT_DATE;
    row.getCell(2).alignment = makeAlign('center');
    row.getCell(3).alignment = makeAlign('center');
    row.getCell(3).dataValidation = {
      type: 'list',
      allowBlank: false,
      formulae: ['"Pemasukan,Kebutuhan,Keinginan,Tabungan"'],
    };
    if (r[2] === 'Pemasukan') {
      row.getCell(3).fill = solidFill(COLOR.greenBg);
      row.getCell(3).font = makeFont({ size: 9.5, bold: true, color: COLOR.greenText });
    } else if (r[2] === 'Tabungan') {
      row.getCell(3).fill = solidFill(COLOR.mintTint);
      row.getCell(3).font = makeFont({ size: 9.5, bold: true, color: COLOR.emeraldDeep });
    } else if (r[2] === 'Keinginan') {
      row.getCell(3).fill = solidFill(COLOR.amberBg);
      row.getCell(3).font = makeFont({ size: 9.5, bold: true, color: COLOR.amberText });
    }
    row.getCell(5).numFmt = FMT_RP;
    row.getCell(5).alignment = makeAlign('right');
  });

  wsData.autoFilter = 'A1:E23';
  autoFitColumns(wsData, 10, 34);

  // Sheet 3: Dashboard_Rekap
  const sumByCat = (cat: string) =>
    budgetRows.filter((r) => r[2] === cat).reduce((s, r) => s + r[4], 0);
  const totIn = sumByCat('Pemasukan');
  const totNeed = sumByCat('Kebutuhan');
  const totWant = sumByCat('Keinginan');
  const totSave = sumByCat('Tabungan');
  const sisa = totIn - totNeed - totWant - totSave;

  const wsDash = wb.addWorksheet('Dashboard_Rekap', {
    properties: { tabColor: { argb: COLOR.emeraldForest } },
    views: [{ showGridLines: false }],
  });
  setColWidths(wsDash, [22, 20, 14, 16, 18, 16]);

  wsDash.mergeCells('A1:F1');
  const title = wsDash.getCell('A1');
  title.value = 'RINGKASAN BUDGET BULANAN  •  METODE 50/30/20';
  title.fill = solidFill(COLOR.emeraldPrimary);
  title.font = makeFont({ size: 15, bold: true, color: COLOR.white });
  title.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(1).height = 34;

  wsDash.mergeCells('A2:F2');
  const sub = wsDash.getCell('A2');
  sub.value = 'Pantau otomatis apakah pemasukanmu mencukupi kebutuhan, keinginan, dan tabungan';
  sub.fill = solidFill(COLOR.emeraldDeep);
  sub.font = makeFont({ size: 10, italic: true, color: COLOR.mintTint });
  sub.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
  wsDash.getRow(2).height = 20;

  wsDash.getRow(3).height = 12;
  wsDash.getRow(4).height = 20;
  wsDash.getRow(5).height = 32;

  applyKpiCard(wsDash, 1, 2, 4, 5, 'TOTAL PEMASUKAN', 'SUMIF(Data_Latihan!C2:C23,"Pemasukan",Data_Latihan!E2:E23)', totIn, FMT_RP);
  applyKpiCard(wsDash, 3, 4, 4, 5, 'TOTAL TABUNGAN', 'SUMIF(Data_Latihan!C2:C23,"Tabungan",Data_Latihan!E2:E23)', totSave, FMT_RP);
  applyKpiCard(wsDash, 5, 6, 4, 5, 'SISA SALDO', 'B9-B10-B11-B12', sisa, FMT_RP);

  wsDash.getRow(6).height = 14;
  wsDash.mergeCells('A7:E7');
  wsDash.getCell('A7').value = 'Alokasi Pengeluaran vs Target Ideal';
  wsDash.getCell('A7').font = makeFont({ size: 12, bold: true, color: COLOR.emeraldDeep });

  const hdr = wsDash.getRow(8);
  ['Kategori', 'Total (Rp)', 'Porsi %', 'Target Ideal', 'Status'].forEach((h, i) => {
    hdr.getCell(i + 1).value = h;
  });
  styleTableHeader(wsDash, 8, 5, 24);

  const summaryItems: Array<[string, number, string, string]> = [
    ['Pemasukan', totIn, '100%', 'Sumber Dana'],
    ['Kebutuhan', totNeed, '≤ 50%', totNeed / totIn <= 0.52 ? 'Aman' : 'Perhatikan'],
    ['Keinginan', totWant, '≤ 30%', totWant / totIn <= 0.3 ? 'Aman' : 'Perhatikan'],
    ['Tabungan', totSave, '≥ 20%', totSave / totIn >= 0.2 ? 'Tercapai' : 'Tingkatkan'],
  ];

  summaryItems.forEach(([cat, total, target, status], idx) => {
    const r = 9 + idx;
    const row = wsDash.getRow(r);
    row.height = 22;
    const bg = idx % 2 === 0 ? COLOR.white : COLOR.zebra;
    row.getCell(1).value = cat;
    row.getCell(2).value = {
      formula: `SUMIF(Data_Latihan!$C$2:$C$23,A${r},Data_Latihan!$E$2:$E$23)`,
      result: total,
    };
    row.getCell(3).value = {
      formula: cat === 'Pemasukan' ? '1' : `IF($B$9>0,B${r}/$B$9,0)`,
      result: cat === 'Pemasukan' ? 1 : total / totIn,
    };
    row.getCell(4).value = target;
    row.getCell(5).value =
      cat === 'Pemasukan'
        ? 'Sumber Dana'
        : cat === 'Kebutuhan'
          ? { formula: `IF(C${r}<=0.52,"Aman","Perhatikan")`, result: status }
          : cat === 'Keinginan'
            ? { formula: `IF(C${r}<=0.3,"Aman","Perhatikan")`, result: status }
            : { formula: `IF(C${r}>=0.2,"Tercapai","Tingkatkan")`, result: status };

    for (let c = 1; c <= 5; c++) {
      row.getCell(c).fill = solidFill(bg);
      row.getCell(c).font = makeFont({ size: 10 });
      row.getCell(c).border = THIN_BORDER;
    }
    row.getCell(2).alignment = makeAlign('right');
    row.getCell(2).numFmt = FMT_RP;
    row.getCell(3).alignment = makeAlign('center');
    row.getCell(3).numFmt = FMT_PCT;
    row.getCell(4).alignment = makeAlign('center');
    row.getCell(5).alignment = makeAlign('center');
    if (status === 'Aman' || status === 'Tercapai') {
      row.getCell(5).fill = solidFill(COLOR.greenBg);
      row.getCell(5).font = makeFont({ size: 9.5, bold: true, color: COLOR.greenText });
    } else if (status === 'Perhatikan' || status === 'Tingkatkan') {
      row.getCell(5).fill = solidFill(COLOR.amberBg);
      row.getCell(5).font = makeFont({ size: 9.5, bold: true, color: COLOR.amberText });
    }
  });
}

// =========================================================================
// Public Download Trigger (Lazy-loads exceljs for fast initial bundle)
// =========================================================================
export async function downloadMiniProjectXlsx(
  projectId: string,
  filename: string
): Promise<void> {
  const ExcelJSModule = await import('exceljs');
  const ExcelJS = ExcelJSModule.default ?? ExcelJSModule;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ExcelMastery by @alifrahmadian.id';
  wb.created = new Date();
  wb.modified = new Date();

  switch (projectId) {
    case 'sales-report-automation':
      buildSalesReportWorkbook(wb);
      break;
    case 'hr-attendance-tracker':
      buildHrAttendanceWorkbook(wb);
      break;
    case 'financial-cashflow-hpp':
      buildCashflowWorkbook(wb);
      break;
    case 'inventory-reorder-alert':
      buildInventoryWorkbook(wb);
      break;
    case 'rekap-nilai-ipk':
      buildRekapNilaiIpkWorkbook(wb);
      break;
    case 'olah-data-kuesioner':
      buildOlahKuesionerWorkbook(wb);
      break;
    case 'budget-bulanan-tabungan':
      buildBudgetBulananWorkbook(wb);
      break;
    default:
      buildSalesReportWorkbook(wb);
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
