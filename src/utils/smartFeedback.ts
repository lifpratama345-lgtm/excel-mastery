import { PracticeExercise } from '../types/excel';

export interface SmartErrorFeedback {
  title: string;
  message: string;
}

export interface ProgressiveHintData {
  functionHint: string;
  patternHint: string;
  answerFormula: string;
  explanation: string;
}

function extractFunctionNames(formula: string): string[] {
  const matches = formula.toUpperCase().matchAll(/\b([A-Z][A-Z0-9_]*)\s*\(/g);
  const unique = new Set<string>();
  for (const m of matches) {
    unique.add(m[1]);
  }
  return Array.from(unique);
}

function extractCellRefs(formula: string): string[] {
  const matches = formula
    .toUpperCase()
    .replace(/"[^"]*"|'[^']*'/g, '')
    .match(/\b\$?[A-F]\$?\d{1,2}(?::\$?[A-F]\$?\d{1,2})?\b/g);
  if (!matches) return [];
  return Array.from(new Set(matches.map((ref) => ref.replace(/\$/g, ''))));
}

function hasUnbalancedParens(str: string): boolean {
  let depth = 0;
  let inQuotes = false;
  let quoteChar = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if ((ch === '"' || ch === "'") && str[i - 1] !== '\\') {
      if (!inQuotes) {
        inQuotes = true;
        quoteChar = ch;
      } else if (quoteChar === ch) {
        inQuotes = false;
      }
      continue;
    }
    if (!inQuotes) {
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth < 0) return true;
      }
    }
  }
  return depth !== 0 || inQuotes;
}

function hasSyntaxTypo(formula: string): boolean {
  if (hasUnbalancedParens(formula)) return true;
  const cleaned = formula.replace(/"[^"]*"|'[^']*'/g, '');
  if (/[,;]\s*\)/.test(cleaned)) return true;
  if (/\(\s*[,;]/.test(cleaned)) return true;
  if (/[,;]{2,}/.test(cleaned)) return true;
  if (/[+\-*/]\s*$/.test(cleaned)) return true;
  if (/:\s*[^A-Fa-f$]/.test(cleaned) || /:\s*$/.test(cleaned)) return true;
  return false;
}

function extractOperator(formula: string): string | null {
  const body = formula.slice(1).replace(/\s+/g, '');
  if (body.includes('(')) return null;
  const match = body.match(/[+\-*/]/);
  return match ? match[0] : null;
}

export function analyzeFormulaMistake(
  submittedRaw: string,
  exercise: PracticeExercise,
  evaluatedDisplay?: string
): SmartErrorFeedback {
  const submitted = submittedRaw.trim();
  const expected = exercise.hintFormula.trim();

  if (!submitted) {
    return {
      title: 'Formula bar masih kosong',
      message: 'Ketik rumus Excel yang diawali tanda sama dengan (=) di sel target.',
    };
  }

  // 1. Missing '=' at the start
  if (!submitted.startsWith('=')) {
    return {
      title: 'Tanda sama dengan (=) belum ada',
      message: 'Jangan lupa awali rumus dengan tanda sama dengan (=).',
    };
  }

  // 2. Unclosed parenthesis or syntax typo
  if (hasSyntaxTypo(submitted)) {
    return {
      title: 'Periksa tanda kurung & sintaks',
      message:
        'Ada kurung yang belum tertutup atau tanda baca yang kurang tepat di rumusmu.',
    };
  }

  const submittedFns = extractFunctionNames(submitted);
  const expectedFns = extractFunctionNames(expected);
  const submittedRefs = extractCellRefs(submitted);
  const expectedRefs = extractCellRefs(expected);

  // 3. Function-based exercises
  if (expectedFns.length > 0) {
    const hasExpectedFn = expectedFns.every((fn) => submittedFns.includes(fn));
    if (!hasExpectedFn) {
      return {
        title: 'Fungsi belum tepat',
        message:
          'Rumus yang digunakan belum tepat untuk kasus ini. Coba cek kembali fungsi yang diminta.',
      };
    }

    const refsMatch =
      expectedRefs.length > 0 &&
      expectedRefs.every((ref) => submittedRefs.includes(ref)) &&
      submittedRefs.length === expectedRefs.length;

    if (!refsMatch) {
      return {
        title: 'Rentang sel perlu dicek lagi',
        message:
          'Rumusnya sudah benar, tapi cek lagi rentang selnya. Pastikan kolom dan baris yang dipilih sesuai soal.',
      };
    }

    return {
      title: evaluatedDisplay
        ? `Hasil belum sesuai (${evaluatedDisplay})`
        : 'Argumen rumus belum tepat',
      message: exercise.errorDetail,
    };
  }

  // 4. Arithmetic / direct cell-reference exercises
  if (submittedFns.length > 0) {
    return {
      title: 'Fungsi belum tepat',
      message:
        'Rumus yang digunakan belum tepat untuk kasus ini. Coba cek kembali fungsi yang diminta.',
    };
  }

  const expectedOp = extractOperator(expected);
  const submittedOp = extractOperator(submitted);
  if (expectedOp !== submittedOp) {
    return {
      title: 'Operator belum tepat',
      message:
        'Rumus yang digunakan belum tepat untuk kasus ini. Coba cek kembali fungsi yang diminta.',
    };
  }

  const refsMatch =
    expectedRefs.length > 0 &&
    expectedRefs.every((ref) => submittedRefs.includes(ref));
  if (!refsMatch) {
    return {
      title: 'Referensi sel perlu dicek lagi',
      message:
        'Rumusnya sudah benar, tapi cek lagi rentang selnya. Pastikan kolom dan baris yang dipilih sesuai soal.',
    };
  }

  return {
    title: evaluatedDisplay
      ? `Hasil belum sesuai (${evaluatedDisplay})`
      : 'Rumus belum sesuai',
    message: exercise.errorDetail,
  };
}

const PATTERN_BY_EXERCISE: Record<string, string> = {
  'ex-w1-1': '=sel_sumber',
  'ex-w1-2': '=sel_uang_jajan - sel_pengeluaran',
  'ex-w1-3': '=sel_harga * sel_qty',
  'ex-w1-4': '=sel_tagihan / sel_jumlah_orang',
  'ex-w1-5': '=SUM(sel_awal:sel_akhir)',
  'ex-w1-avg': '=AVERAGE(sel_awal:sel_akhir)',
  'ex-w2-1': '=SUM(rentang_angka)',
  'ex-w2-2': '=AVERAGE(rentang_nilai)',
  'ex-w2-4': '=SUMIF(rentang_channel, "Shopee", rentang_omzet)',
  'ex-sumifs': '=SUMIFS(rentang_jumlah, rentang_kriteria1, "kriteria1", rentang_kriteria2, "kriteria2")',
  'ex-umkm-hpp': '=sel_harga_jual - sel_hpp',
  'ex-kuesioner': '=MEDIAN(rentang_skor)',
  'ex-if': '=IF(sel_stok<=sel_min_stok, "Restock", "Aman")',
  'ex-iferror': '=IFERROR(rumus_utama, "nilai_jika_error")',
  'ex-hr-countifs': '=COUNTIFS(rentang_divisi, "Operations", rentang_status, "Terlambat")',
  'ex-mhs-ifs': '=IFS(sel>=85, "A", sel>=75, "B", sel>=65, "C", sel>=0, "D")',
  'ex-mhs-countif': '=COUNTIF(rentang_jawaban, "Setuju")',
  'ex-trim': '=TRIM(sel_teks)',
  'ex-proper': '=PROPER(sel_teks)',
  'ex-textjoin': '=TEXTJOIN("pemisah", TRUE, rentang_teks)',
  'ex-xlookup': '=XLOOKUP(nilai_dicari, kolom_pencarian, kolom_hasil)',
  'ex-vendor-vlookup': '=VLOOKUP(sel_cari, tabel_referensi, nomor_kolom, FALSE)',
  'ex-indexmatch': '=INDEX(kolom_hasil, MATCH("nilai_dicari", kolom_pencarian, 0))',
  'ex-mhs-sumproduct': '=SUMPRODUCT(rentang_sks, rentang_bobot)',
  'ex-filter': '=FILTER(tabel_data, kondisi_rentang>nilai)',
};

const FUNCTION_HINT_BY_EXERCISE: Record<string, string> = {
  'ex-w1-1': 'Gunakan referensi sel langsung dengan tanda sama dengan (=).',
  'ex-w1-2': 'Gunakan operator pengurangan (-) antar sel.',
  'ex-w1-3': 'Gunakan operator perkalian (*) antar sel.',
  'ex-w1-4': 'Gunakan operator pembagian (/) antar sel.',
  'ex-umkm-hpp': 'Gunakan operator pengurangan (-) antara Harga Jual dan HPP.',
};

export function getProgressiveHints(
  exercise: PracticeExercise
): ProgressiveHintData {
  const fns = extractFunctionNames(exercise.hintFormula);
  const functionHint =
    FUNCTION_HINT_BY_EXERCISE[exercise.id] ??
    (fns.length > 0
      ? `Fungsi yang dibutuhkan: ${fns.join(' + ')}`
      : 'Gunakan referensi sel langsung atau operator aritmatika (+, -, *, /).');

  const patternHint =
    PATTERN_BY_EXERCISE[exercise.id] ??
    (fns.length > 0
      ? `=${fns[0]}(argumen1, argumen2, ...)`
      : '=sel_a [operator] sel_b');

  return {
    functionHint,
    patternHint,
    answerFormula: exercise.hintFormula,
    explanation: exercise.hintExplanation,
  };
}
