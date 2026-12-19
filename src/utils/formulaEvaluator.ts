import { GridCell } from '../types/excel';

const COL_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export interface EvalResult {
  display: string;
  numericValue?: number;
  textValue?: string;
  isError: boolean;
}

export function formatIndonesianNumber(num: number): string {
  if (!Number.isFinite(num)) return '#NUM!';
  const rounded = Math.round(num * 100) / 100;
  return new Intl.NumberFormat('id-ID').format(rounded);
}

export function parseCellRef(ref: string): { col: string; row: number } | null {
  const clean = ref.replace(/\$/g, '').trim().toUpperCase();
  const match = clean.match(/^([A-F])(\d{1,2})$/);
  if (!match) return null;
  const row = parseInt(match[2], 10);
  if (row < 1 || row > 12) return null;
  return { col: match[1], row };
}

export function expandRange(rangeStr: string): string[] {
  const parts = rangeStr.split(':').map((p) => p.trim());
  if (parts.length !== 2) return [];
  const start = parseCellRef(parts[0]);
  const end = parseCellRef(parts[1]);
  if (!start || !end) return [];

  const startColIdx = COL_LETTERS.indexOf(start.col as (typeof COL_LETTERS)[number]);
  const endColIdx = COL_LETTERS.indexOf(end.col as (typeof COL_LETTERS)[number]);
  if (startColIdx === -1 || endColIdx === -1) return [];

  const minCol = Math.min(startColIdx, endColIdx);
  const maxCol = Math.max(startColIdx, endColIdx);
  const minRow = Math.min(start.row, end.row);
  const maxRow = Math.max(start.row, end.row);

  const refs: string[] = [];
  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      refs.push(`${COL_LETTERS[c]}${r}`);
    }
  }
  return refs;
}

function getRawCellValue(grid: Record<string, GridCell>, ref: string): string {
  const parsed = parseCellRef(ref);
  if (!parsed) return '';
  const key = `${parsed.col}${parsed.row}`;
  return grid[key]?.raw ?? '';
}

function toNumber(val: string): number | null {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const normalized = trimmed.replace(/\./g, '').replace(',', '.');
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return parseFloat(trimmed);
  }
  if (/^-?\d+(\.\d+)?$/.test(normalized)) {
    return parseFloat(normalized);
  }
  return null;
}

function stripQuotes(str: string): string {
  const trimmed = str.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function splitTopLevelArgs(argString: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let inQuotes = false;
  let quoteChar = '';

  for (let i = 0; i < argString.length; i++) {
    const ch = argString[i];
    if ((ch === '"' || ch === "'") && argString[i - 1] !== '\\') {
      if (!inQuotes) {
        inQuotes = true;
        quoteChar = ch;
      } else if (quoteChar === ch) {
        inQuotes = false;
      }
      current += ch;
      continue;
    }

    if (!inQuotes) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if ((ch === ',' || ch === ';') && depth === 0) {
        args.push(current.trim());
        current = '';
        continue;
      }
    }
    current += ch;
  }

  if (current.trim().length > 0 || argString.trim().endsWith(',')) {
    args.push(current.trim());
  }
  return args;
}

function matchesCriteria(cellVal: string, criteriaRaw: string): boolean {
  const criteria = stripQuotes(criteriaRaw).trim();
  const opMatch = criteria.match(/^(>=|<=|<>|>|<|=)(.*)$/);
  if (opMatch) {
    const op = opMatch[1];
    const rhsStr = opMatch[2].trim();
    const lhsNum = toNumber(cellVal);
    const rhsNum = toNumber(rhsStr);
    if (lhsNum !== null && rhsNum !== null) {
      switch (op) {
        case '>':
          return lhsNum > rhsNum;
        case '<':
          return lhsNum < rhsNum;
        case '>=':
          return lhsNum >= rhsNum;
        case '<=':
          return lhsNum <= rhsNum;
        case '<>':
          return lhsNum !== rhsNum;
        case '=':
          return lhsNum === rhsNum;
      }
    }
    const lhsLow = cellVal.trim().toLowerCase();
    const rhsLow = rhsStr.toLowerCase();
    if (op === '=') return lhsLow === rhsLow;
    if (op === '<>') return lhsLow !== rhsLow;
    return false;
  }

  const cellNum = toNumber(cellVal);
  const critNum = toNumber(criteria);
  if (cellNum !== null && critNum !== null) {
    return cellNum === critNum;
  }
  return cellVal.trim().toLowerCase() === criteria.toLowerCase();
}

function resolveScalarValue(
  expr: string,
  grid: Record<string, GridCell>,
  visited: Set<string>
): EvalResult {
  const trimmed = expr.trim();
  if (!trimmed) return { display: '', textValue: '', isError: false };

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    const text = trimmed.slice(1, -1);
    return { display: text, textValue: text, isError: false };
  }

  const upper = trimmed.toUpperCase();
  if (upper === 'TRUE') return { display: 'TRUE', textValue: 'TRUE', numericValue: 1, isError: false };
  if (upper === 'FALSE') return { display: 'FALSE', textValue: 'FALSE', numericValue: 0, isError: false };

  const num = toNumber(trimmed);
  if (num !== null && !trimmed.includes(':')) {
    return {
      display: formatIndonesianNumber(num),
      numericValue: num,
      textValue: String(num),
      isError: false,
    };
  }

  const cellRef = parseCellRef(trimmed);
  if (cellRef) {
    const key = `${cellRef.col}${cellRef.row}`;
    if (visited.has(key)) {
      return { display: '#REF!', isError: true };
    }
    const raw = getRawCellValue(grid, key);
    if (raw.startsWith('=')) {
      const nextVisited = new Set(visited);
      nextVisited.add(key);
      return evaluateExcelFormula(raw, grid, nextVisited);
    }
    const cellNum = toNumber(raw);
    if (cellNum !== null) {
      return {
        display: formatIndonesianNumber(cellNum),
        numericValue: cellNum,
        textValue: raw,
        isError: false,
      };
    }
    return { display: raw, textValue: raw, isError: false };
  }

  if (trimmed.includes('(') && trimmed.endsWith(')')) {
    return evaluateExcelFormula('=' + trimmed, grid, visited);
  }

  return evaluateArithmetic(trimmed, grid, visited);
}

function evaluateArithmetic(
  expr: string,
  grid: Record<string, GridCell>,
  visited: Set<string>
): EvalResult {
  // Replace cell refs and function calls inside simple arithmetic expressions (+, -, *, /)
  const tokens = expr.split(/([+\-*/])/);
  if (tokens.length === 1) {
    return { display: '#NAME?', isError: true };
  }

  let acc: number | null = null;
  let pendingOp = '+';

  for (const rawTok of tokens) {
    const tok = rawTok.trim();
    if (!tok) continue;
    if (tok === '+' || tok === '-' || tok === '*' || tok === '/') {
      pendingOp = tok;
      continue;
    }
    const val = resolveScalarValue(tok, grid, visited);
    if (val.isError || val.numericValue === undefined) {
      return { display: val.isError ? val.display : '#VALUE!', isError: true };
    }
    if (acc === null) {
      acc = val.numericValue;
    } else {
      if (pendingOp === '+') acc += val.numericValue;
      else if (pendingOp === '-') acc -= val.numericValue;
      else if (pendingOp === '*') acc *= val.numericValue;
      else if (pendingOp === '/') {
        if (val.numericValue === 0) return { display: '#DIV/0!', isError: true };
        acc /= val.numericValue;
      }
    }
  }

  if (acc === null) return { display: '#VALUE!', isError: true };
  return {
    display: formatIndonesianNumber(acc),
    numericValue: acc,
    textValue: String(acc),
    isError: false,
  };
}

function collectNumericValues(
  args: string[],
  grid: Record<string, GridCell>,
  visited: Set<string>
): { values: number[]; error?: string } {
  const values: number[] = [];
  for (const arg of args) {
    if (arg.includes(':')) {
      const refs = expandRange(arg);
      if (refs.length === 0) return { values: [], error: '#REF!' };
      for (const ref of refs) {
        const res = resolveScalarValue(ref, grid, visited);
        if (res.isError) return { values: [], error: res.display };
        if (res.numericValue !== undefined) values.push(res.numericValue);
      }
    } else {
      const res = resolveScalarValue(arg, grid, visited);
      if (res.isError) return { values: [], error: res.display };
      if (res.numericValue !== undefined) values.push(res.numericValue);
    }
  }
  return { values };
}

function collectRangeCells(rangeStr: string, grid: Record<string, GridCell>): string[] {
  if (!rangeStr.includes(':')) {
    const parsed = parseCellRef(rangeStr);
    return parsed ? [getRawCellValue(grid, `${parsed.col}${parsed.row}`)] : [];
  }
  return expandRange(rangeStr).map((ref) => getRawCellValue(grid, ref));
}

function evaluateCondition(
  condExpr: string,
  grid: Record<string, GridCell>,
  visited: Set<string>
): boolean | null {
  const match = condExpr.match(/^(.+?)(>=|<=|<>|>|<|=)(.+)$/);
  if (!match) return null;
  const lhs = resolveScalarValue(match[1], grid, visited);
  const op = match[2];
  const rhs = resolveScalarValue(match[3], grid, visited);
  if (lhs.isError || rhs.isError) return null;

  if (lhs.numericValue !== undefined && rhs.numericValue !== undefined) {
    switch (op) {
      case '>':
        return lhs.numericValue > rhs.numericValue;
      case '<':
        return lhs.numericValue < rhs.numericValue;
      case '>=':
        return lhs.numericValue >= rhs.numericValue;
      case '<=':
        return lhs.numericValue <= rhs.numericValue;
      case '<>':
        return lhs.numericValue !== rhs.numericValue;
      case '=':
        return lhs.numericValue === rhs.numericValue;
    }
  }
  const lStr = (lhs.textValue ?? lhs.display).toLowerCase();
  const rStr = (rhs.textValue ?? rhs.display).toLowerCase();
  if (op === '=') return lStr === rStr;
  if (op === '<>') return lStr !== rStr;
  return false;
}

export function evaluateExcelFormula(
  formulaInput: string,
  grid: Record<string, GridCell>,
  visited: Set<string> = new Set()
): EvalResult {
  const trimmed = formulaInput.trim();
  if (!trimmed) {
    return { display: '', textValue: '', isError: false };
  }

  if (!trimmed.startsWith('=')) {
    const num = toNumber(trimmed);
    if (num !== null) {
      return {
        display: formatIndonesianNumber(num),
        numericValue: num,
        textValue: trimmed,
        isError: false,
      };
    }
    return { display: trimmed, textValue: trimmed, isError: false };
  }

  const body = trimmed.slice(1).trim();
  const fnMatch = body.match(/^([A-Za-z_][A-Za-z0-9_]*)\(([\s\S]*)\)$/);

  if (!fnMatch) {
    // Could be cell ref (=D2) or arithmetic (=D2*$F$1)
    if (parseCellRef(body)) {
      return resolveScalarValue(body, grid, visited);
    }
    if (/[+\-*/]/.test(body)) {
      return evaluateArithmetic(body, grid, visited);
    }
    return { display: '#VALUE!', isError: true };
  }

  const fnName = fnMatch[1].toUpperCase();
  const args = splitTopLevelArgs(fnMatch[2]);

  switch (fnName) {
    case 'SUM': {
      const { values, error } = collectNumericValues(args, grid, visited);
      if (error) return { display: error, isError: true };
      const sum = values.reduce((a, b) => a + b, 0);
      return { display: formatIndonesianNumber(sum), numericValue: sum, isError: false };
    }

    case 'AVERAGE': {
      const { values, error } = collectNumericValues(args, grid, visited);
      if (error) return { display: error, isError: true };
      if (values.length === 0) return { display: '#DIV/0!', isError: true };
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      return { display: formatIndonesianNumber(avg), numericValue: avg, isError: false };
    }

    case 'MIN': {
      const { values, error } = collectNumericValues(args, grid, visited);
      if (error) return { display: error, isError: true };
      const min = values.length ? Math.min(...values) : 0;
      return { display: formatIndonesianNumber(min), numericValue: min, isError: false };
    }

    case 'MAX': {
      const { values, error } = collectNumericValues(args, grid, visited);
      if (error) return { display: error, isError: true };
      const max = values.length ? Math.max(...values) : 0;
      return { display: formatIndonesianNumber(max), numericValue: max, isError: false };
    }

    case 'COUNT': {
      const { values, error } = collectNumericValues(args, grid, visited);
      if (error) return { display: error, isError: true };
      return {
        display: formatIndonesianNumber(values.length),
        numericValue: values.length,
        isError: false,
      };
    }

    case 'COUNTA': {
      let count = 0;
      for (const arg of args) {
        const vals = collectRangeCells(arg, grid);
        count += vals.filter((v) => v.trim().length > 0).length;
      }
      return { display: formatIndonesianNumber(count), numericValue: count, isError: false };
    }

    case 'COUNTIF': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const rangeVals = collectRangeCells(args[0], grid);
      if (rangeVals.length === 0) return { display: '#REF!', isError: true };
      const count = rangeVals.filter((v) => matchesCriteria(v, args[1])).length;
      return { display: formatIndonesianNumber(count), numericValue: count, isError: false };
    }

    case 'SUMIF': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const critRefs = expandRange(args[0]);
      if (critRefs.length === 0) return { display: '#VALUE!', isError: true };
      const sumRefs = args[2] ? expandRange(args[2]) : critRefs;
      if (sumRefs.length === 0) return { display: '#VALUE!', isError: true };

      // Ensure sum_range corresponds cleanly when criteria is single column
      if (!args[2] && critRefs.length === 0) return { display: '#VALUE!', isError: true };

      let sum = 0;
      let hasInvalidCriteria = false;
      const critRaw = args[1].trim();
      // Check if non-numeric string criteria is missing quotes when it doesn't point to a cell
      if (
        !critRaw.startsWith('"') &&
        !critRaw.startsWith("'") &&
        toNumber(critRaw) === null &&
        !parseCellRef(critRaw)
      ) {
        hasInvalidCriteria = true;
      }
      if (hasInvalidCriteria) {
        return { display: '#NAME?', isError: true };
      }

      const resolvedCrit = parseCellRef(critRaw)
        ? resolveScalarValue(critRaw, grid, visited).display
        : critRaw;

      for (let i = 0; i < critRefs.length; i++) {
        const val = getRawCellValue(grid, critRefs[i]);
        if (matchesCriteria(val, resolvedCrit)) {
          const targetRef = sumRefs[i];
          if (targetRef) {
            const num = toNumber(getRawCellValue(grid, targetRef));
            if (num !== null) sum += num;
          }
        }
      }
      return { display: formatIndonesianNumber(sum), numericValue: sum, isError: false };
    }

    case 'SUMIFS': {
      if (args.length < 3 || args.length % 2 === 0) return { display: '#VALUE!', isError: true };
      const sumRefs = expandRange(args[0]);
      if (sumRefs.length === 0) return { display: '#VALUE!', isError: true };

      const pairs: { refs: string[]; crit: string }[] = [];
      for (let i = 1; i < args.length; i += 2) {
        const cRefs = expandRange(args[i]);
        if (cRefs.length === 0) return { display: '#VALUE!', isError: true };
        pairs.push({ refs: cRefs, crit: args[i + 1] });
      }

      let total = 0;
      for (let idx = 0; idx < sumRefs.length; idx++) {
        const allMatch = pairs.every((p) => {
          const ref = p.refs[idx];
          if (!ref) return false;
          return matchesCriteria(getRawCellValue(grid, ref), p.crit);
        });
        if (allMatch) {
          const num = toNumber(getRawCellValue(grid, sumRefs[idx]));
          if (num !== null) total += num;
        }
      }
      return { display: formatIndonesianNumber(total), numericValue: total, isError: false };
    }

    case 'IF': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const cond = evaluateCondition(args[0], grid, visited);
      if (cond === null) return { display: '#VALUE!', isError: true };
      const branch = cond ? args[1] : (args[2] ?? 'FALSE');
      return resolveScalarValue(branch, grid, visited);
    }

    case 'IFERROR': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const primary = resolveScalarValue(args[0], grid, visited);
      if (primary.isError) {
        return resolveScalarValue(args[1], grid, visited);
      }
      return primary;
    }

    case 'VLOOKUP': {
      if (args.length < 3) return { display: '#VALUE!', isError: true };
      const lookupRes = resolveScalarValue(args[0], grid, visited);
      if (lookupRes.isError) return lookupRes;
      const lookupKey = (lookupRes.textValue ?? lookupRes.display).trim().toLowerCase();

      const tableParts = args[1].split(':').map((p) => parseCellRef(p));
      if (tableParts.length !== 2 || !tableParts[0] || !tableParts[1]) {
        return { display: '#REF!', isError: true };
      }
      const startCol = COL_LETTERS.indexOf(tableParts[0].col as (typeof COL_LETTERS)[number]);
      const endCol = COL_LETTERS.indexOf(tableParts[1].col as (typeof COL_LETTERS)[number]);
      const minRow = Math.min(tableParts[0].row, tableParts[1].row);
      const maxRow = Math.max(tableParts[0].row, tableParts[1].row);
      const colOffset = parseInt(args[2], 10) - 1;
      if (isNaN(colOffset) || colOffset < 0 || startCol + colOffset > endCol) {
        return { display: '#REF!', isError: true };
      }

      const targetColLetter = COL_LETTERS[startCol + colOffset];
      const firstColLetter = COL_LETTERS[startCol];
      for (let r = minRow; r <= maxRow; r++) {
        const cellVal = getRawCellValue(grid, `${firstColLetter}${r}`).trim().toLowerCase();
        if (cellVal === lookupKey) {
          return resolveScalarValue(`${targetColLetter}${r}`, grid, visited);
        }
      }
      return { display: '#N/A', isError: true };
    }

    case 'XLOOKUP': {
      if (args.length < 3) return { display: '#VALUE!', isError: true };
      const lookupRes = resolveScalarValue(args[0], grid, visited);
      if (lookupRes.isError) return lookupRes;
      const lookupKey = (lookupRes.textValue ?? lookupRes.display).trim().toLowerCase();
      const lookupRefs = expandRange(args[1]);
      const returnRefs = expandRange(args[2]);
      if (lookupRefs.length === 0 || returnRefs.length === 0) {
        return { display: '#VALUE!', isError: true };
      }
      for (let i = 0; i < lookupRefs.length; i++) {
        const candidate = getRawCellValue(grid, lookupRefs[i]).trim().toLowerCase();
        if (candidate === lookupKey && returnRefs[i]) {
          return resolveScalarValue(returnRefs[i], grid, visited);
        }
      }
      if (args[3]) {
        return resolveScalarValue(args[3], grid, visited);
      }
      return { display: '#N/A', isError: true };
    }

    case 'MATCH': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const lookupRes = resolveScalarValue(args[0], grid, visited);
      if (lookupRes.isError) return lookupRes;
      const lookupKey = (lookupRes.textValue ?? lookupRes.display).trim().toLowerCase();
      const lookupRefs = expandRange(args[1]);
      for (let i = 0; i < lookupRefs.length; i++) {
        if (getRawCellValue(grid, lookupRefs[i]).trim().toLowerCase() === lookupKey) {
          return {
            display: String(i + 1),
            numericValue: i + 1,
            textValue: String(i + 1),
            isError: false,
          };
        }
      }
      return { display: '#N/A', isError: true };
    }

    case 'INDEX': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const arrayRefs = expandRange(args[0]);
      const rowIdxRes = resolveScalarValue(args[1], grid, visited);
      if (rowIdxRes.isError || rowIdxRes.numericValue === undefined) {
        return { display: rowIdxRes.isError ? rowIdxRes.display : '#VALUE!', isError: true };
      }
      const idx = Math.round(rowIdxRes.numericValue) - 1;
      if (idx < 0 || idx >= arrayRefs.length) {
        return { display: '#REF!', isError: true };
      }
      return resolveScalarValue(arrayRefs[idx], grid, visited);
    }

    case 'TRIM': {
      if (args.length < 1) return { display: '#VALUE!', isError: true };
      const res = resolveScalarValue(args[0], grid, visited);
      if (res.isError) return res;
      const cleaned = (res.textValue ?? res.display).trim().replace(/\s+/g, ' ');
      return { display: cleaned, textValue: cleaned, isError: false };
    }

    case 'PROPER': {
      if (args.length < 1) return { display: '#VALUE!', isError: true };
      const res = resolveScalarValue(args[0], grid, visited);
      if (res.isError) return res;
      const proper = (res.textValue ?? res.display)
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return { display: proper, textValue: proper, isError: false };
    }

    case 'UPPER': {
      if (args.length < 1) return { display: '#VALUE!', isError: true };
      const res = resolveScalarValue(args[0], grid, visited);
      if (res.isError) return res;
      const out = (res.textValue ?? res.display).toUpperCase();
      return { display: out, textValue: out, isError: false };
    }

    case 'LOWER': {
      if (args.length < 1) return { display: '#VALUE!', isError: true };
      const res = resolveScalarValue(args[0], grid, visited);
      if (res.isError) return res;
      const out = (res.textValue ?? res.display).toLowerCase();
      return { display: out, textValue: out, isError: false };
    }

    case 'TEXTJOIN': {
      if (args.length < 3) return { display: '#VALUE!', isError: true };
      const delimiter = stripQuotes(args[0]);
      const ignoreEmpty = args[1].trim().toUpperCase() === 'TRUE' || args[1].trim() === '1';
      const parts: string[] = [];
      for (let i = 2; i < args.length; i++) {
        const vals = collectRangeCells(args[i], grid);
        for (const v of vals) {
          if (ignoreEmpty && v.trim() === '') continue;
          parts.push(v);
        }
      }
      const joined = parts.join(delimiter);
      return { display: joined, textValue: joined, isError: false };
    }

    case 'FILTER': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const arrayParts = args[0].split(':').map((p) => parseCellRef(p));
      if (arrayParts.length !== 2 || !arrayParts[0] || !arrayParts[1]) {
        return { display: '#REF!', isError: true };
      }
      const condMatch = args[1].match(/^(.+?)(>=|<=|<>|>|<|=)(.+)$/);
      if (!condMatch) return { display: '#VALUE!', isError: true };
      const condRefs = expandRange(condMatch[1].trim());
      const op = condMatch[2];
      const rhsRaw = condMatch[3].trim();
      const rhsNum = toNumber(rhsRaw);
      const rhsStr = stripQuotes(rhsRaw).toLowerCase();

      const minRow = Math.min(arrayParts[0].row, arrayParts[1].row);
      const maxRow = Math.max(arrayParts[0].row, arrayParts[1].row);
      const firstCol = arrayParts[0].col;

      const matchedIds: string[] = [];
      for (let i = 0; i <= maxRow - minRow; i++) {
        const condRef = condRefs[i];
        if (!condRef) continue;
        const val = getRawCellValue(grid, condRef);
        const valNum = toNumber(val);
        let ok = false;
        if (valNum !== null && rhsNum !== null) {
          if (op === '>') ok = valNum > rhsNum;
          else if (op === '<') ok = valNum < rhsNum;
          else if (op === '>=') ok = valNum >= rhsNum;
          else if (op === '<=') ok = valNum <= rhsNum;
          else if (op === '=') ok = valNum === rhsNum;
          else if (op === '<>') ok = valNum !== rhsNum;
        } else {
          if (op === '=') ok = val.trim().toLowerCase() === rhsStr;
          else if (op === '<>') ok = val.trim().toLowerCase() !== rhsStr;
        }
        if (ok) {
          matchedIds.push(getRawCellValue(grid, `${firstCol}${minRow + i}`));
        }
      }

      if (matchedIds.length === 0) {
        if (args[2]) return resolveScalarValue(args[2], grid, visited);
        return { display: '#CALC!', isError: true };
      }
      const summary = `${matchedIds.length} baris (${matchedIds.join(', ')})`;
      return { display: summary, textValue: summary, isError: false };
    }

    case 'MEDIAN': {
      const { values, error } = collectNumericValues(args, grid, visited);
      if (error) return { display: error, isError: true };
      if (values.length === 0) return { display: '#NUM!', isError: true };
      const sorted = [...values].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      const median =
        sorted.length % 2 === 0
          ? (sorted[mid - 1] + sorted[mid]) / 2
          : sorted[mid];
      return {
        display: formatIndonesianNumber(median),
        numericValue: median,
        isError: false,
      };
    }

    case 'SUMPRODUCT': {
      if (args.length < 2) return { display: '#VALUE!', isError: true };
      const arrays = args.map((arg) => {
        const refs = arg.includes(':') ? expandRange(arg) : [arg];
        return refs.map((ref) => {
          const res = resolveScalarValue(ref, grid, visited);
          return res.numericValue ?? 0;
        });
      });
      const len = arrays[0].length;
      if (len === 0 || arrays.some((arr) => arr.length !== len)) {
        return { display: '#VALUE!', isError: true };
      }
      let total = 0;
      for (let i = 0; i < len; i++) {
        let prod = 1;
        for (const arr of arrays) {
          prod *= arr[i];
        }
        total += prod;
      }
      return {
        display: formatIndonesianNumber(total),
        numericValue: total,
        isError: false,
      };
    }

    case 'COUNTIFS': {
      if (args.length < 2 || args.length % 2 !== 0) {
        return { display: '#VALUE!', isError: true };
      }
      const pairs: { refs: string[]; crit: string }[] = [];
      for (let i = 0; i < args.length; i += 2) {
        const refs = expandRange(args[i]);
        if (refs.length === 0) return { display: '#VALUE!', isError: true };
        pairs.push({ refs, crit: args[i + 1] });
      }
      const len = pairs[0].refs.length;
      let count = 0;
      for (let idx = 0; idx < len; idx++) {
        const ok = pairs.every((p) => {
          const ref = p.refs[idx];
          if (!ref) return false;
          return matchesCriteria(getRawCellValue(grid, ref), p.crit);
        });
        if (ok) count++;
      }
      return {
        display: formatIndonesianNumber(count),
        numericValue: count,
        isError: false,
      };
    }

    case 'IFS': {
      if (args.length < 2 || args.length % 2 !== 0) {
        return { display: '#VALUE!', isError: true };
      }
      for (let i = 0; i < args.length; i += 2) {
        const condExpr = args[i].trim();
        const isTrueLiteral = condExpr.toUpperCase() === 'TRUE';
        const matched = isTrueLiteral
          ? true
          : evaluateCondition(condExpr, grid, visited);
        if (matched === null) return { display: '#VALUE!', isError: true };
        if (matched) {
          return resolveScalarValue(args[i + 1], grid, visited);
        }
      }
      return { display: '#N/A', isError: true };
    }

    default:
      return { display: '#NAME?', isError: true };
  }
}

export function generateSpreadsheetDownload(
  filename: string,
  sheetTitle: string,
  columns: string[],
  rows: (string | number)[][]
): void {
  const escapeXml = (val: string | number) =>
    String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const headerCells = columns
    .map(
      (col) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(col)}</Data></Cell>`
    )
    .join('');

  const dataRows = rows
    .map((row) => {
      const cells = row
        .map((cell) => {
          if (typeof cell === 'string' && cell.startsWith('=')) {
            return `<Cell ss:Formula="${escapeXml(cell)}"><Data ss:Type="Number">0</Data></Cell>`;
          }
          if (typeof cell === 'number') {
            return `<Cell><Data ss:Type="Number">${cell}</Data></Cell>`;
          }
          return `<Cell><Data ss:Type="String">${escapeXml(cell)}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('');

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#064E3B" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="${escapeXml(sheetTitle)}">
  <Table>
   <Row>${headerCells}</Row>
   ${dataRows}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
