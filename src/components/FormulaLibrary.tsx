import { useState } from 'react';
import { ArrowRight, Check, Copy, Search } from 'lucide-react';
import { FormulaCardItem, FormulaCategory } from '../types/excel';

interface FormulaLibraryProps {
  formulas: FormulaCardItem[];
  onTryFormula: (exerciseId: string) => void;
}

const CATEGORIES: FormulaCategory[] = [
  'All',
  'Dasar',
  'Logika',
  'Lookup',
  'Teks',
  'Dynamic Arrays',
];

const USE_CASE_KEYWORDS: Record<string, string> = {
  xlookup: 'cari data pencarian lookup harga sku tabel modern pengganti vlookup',
  vlookup: 'cari data pencarian vertikal lookup harga sku tabel',
  sum: 'jumlah total penjumlahan omzet angka dasar',
  average: 'rata-rata mean nilai tengah omzet statistik dasar',
  sumif: 'jumlah bersyarat kondisi satu kriteria cabang kota',
  sumifs: 'jumlah bersyarat banyak kondisi multi kriteria rekap penjualan',
  if: 'logika kondisi jika benar salah target status otomatis',
  iferror: 'error tangkap #n/a #div/0! rapikan pesan gagal fallback',
  filter: 'saring data filter dinamis array kondisi laporan otomatis',
  trim: 'rapikan teks hapus spasi ganda berlebih bersihkan data cleaning',
  textjoin: 'gabung teks gabungkan sel rapikan daftar pemisah koma',
  'index-match': 'cari data dua arah lookup fleksibel posisi baris matriks',
  indexmatch: 'cari data dua arah lookup fleksibel posisi baris matriks',
};

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for restricted iframe permissions
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function FormulaLibrary({ formulas, onTryFormula }: FormulaLibraryProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FormulaCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, syntax: string) => {
    const ok = await copyTextToClipboard(syntax);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    }
  };

  const filtered = formulas.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const idKey = item.id.toLowerCase();
    const nameKey = item.name.toLowerCase().replace(/\s+/g, '');
    const extraKeywords =
      USE_CASE_KEYWORDS[idKey] || USE_CASE_KEYWORDS[nameKey] || '';
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.syntax.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      extraKeywords.includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Header & Search Bar */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] font-extrabold tracking-tight text-on-surface text-balance">
            Formula Library &amp; Cheatsheet
          </h1>
          <p className="font-body text-base leading-6 text-on-surface-muted max-w-prose">
            Referensi cepat rumus Excel paling sering dipakai di dunia kerja,
            lengkap dengan salin cepat dan latihan langsung.
          </p>
        </div>

        <div className="w-full md:w-96">
          <label htmlFor="formula-search" className="sr-only">
            Cari rumus Excel
          </label>
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-on-surface-muted absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="formula-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari rumus: cari data, rata-rata, rapikan teks..."
              className="w-full min-h-[44px] sm:min-h-[42px] pl-10 pr-4 py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
            />
          </div>
        </div>
      </section>

      {/* Emerald Category Tabs */}
      <div
        role="tablist"
        aria-label="Kategori Rumus Excel"
        className="flex flex-wrap items-center gap-2"
      >
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => setSelectedCategory(category)}
              className={`min-h-[40px] sm:min-h-0 px-4 py-2 sm:py-1.5 rounded-full font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-primary ${
                isSelected
                  ? 'bg-emerald-primary text-on-emerald-primary'
                  : 'bg-surface-card border border-border-neutral text-on-surface-muted hover:bg-mint-soft hover:text-on-mint-soft'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Formula Card Grid */}
      {filtered.length > 0 ? (
        <section
          aria-label="Daftar Rumus Excel"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
        >
          {filtered.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="min-w-0 bg-surface-card border border-border-neutral rounded-md p-6 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-2.5 min-w-0">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-[22px] leading-[30px] font-bold tracking-tight text-emerald-deep">
                      {item.name}
                    </h2>
                    <span className="font-label text-xs font-semibold text-emerald-forest whitespace-nowrap shrink-0">
                      {item.category}
                    </span>
                  </header>
                  <p className="font-body text-sm leading-[21px] text-on-surface-muted">
                    {item.description}
                  </p>
                  <div className="bg-mint-soft text-on-mint-soft rounded-sm p-2.5 overflow-x-auto touch-pan-x">
                    <code className="font-mono text-xs font-medium whitespace-nowrap">
                      {item.syntax}
                    </code>
                  </div>
                </div>

                <footer className="pt-3 border-t border-border-neutral flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.syntax)}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold border transition-colors duration-120 cursor-pointer whitespace-nowrap ${
                      isCopied
                        ? 'bg-mint-soft text-emerald-deep border-emerald-primary'
                        : 'bg-surface text-on-surface-muted border-border-neutral hover:bg-mint-soft hover:text-emerald-deep hover:border-mint-tint'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Rumus</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onTryFormula(item.exerciseId)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 bg-emerald-primary text-on-emerald-primary hover:bg-emerald-forest hover:text-on-emerald-forest px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
                  >
                    <span>Latihan Rumus Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="bg-surface-card border border-border-neutral rounded-md p-10 text-center flex flex-col items-center gap-3">
          <p className="font-headline text-lg font-semibold text-on-surface">
            Rumus tidak ditemukan
          </p>
          <p className="font-body text-sm text-on-surface-muted">
            Tidak ada rumus yang cocok dengan pencarian &ldquo;{searchQuery}
            &rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="mt-1 px-4 py-2 rounded-sm bg-emerald-primary text-on-emerald-primary font-label text-xs font-semibold cursor-pointer hover:bg-emerald-forest hover:text-on-emerald-forest transition-colors"
          >
            Reset Pencarian
          </button>
        </div>
      )}
    </div>
  );
}

