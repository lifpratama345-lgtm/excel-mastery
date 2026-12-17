import { useState } from 'react';
import { Search } from 'lucide-react';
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

export function FormulaLibrary({ formulas, onTryFormula }: FormulaLibraryProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FormulaCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = formulas.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.syntax.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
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
            lengkap dengan sintaks dan contoh langsung.
          </p>
        </div>

        <div className="w-full md:w-80">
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
              placeholder="Cari rumus (mis. XLOOKUP, IF)..."
              className="w-full min-h-[44px] sm:min-h-0 pl-10 pr-4 py-2.5 sm:py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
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
          {filtered.map((item) => (
            <article
              key={item.id}
              className="min-w-0 bg-surface-card border border-border-neutral rounded-md p-6 flex flex-col justify-between gap-4 h-full"
            >
              <div className="flex flex-col gap-2.5 min-w-0">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-[22px] leading-[30px] font-bold tracking-tight text-emerald-deep">
                    {item.name}
                  </h2>
                  <span className="bg-mint-tint text-on-mint-tint px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0">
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

              <footer className="pt-3 border-t border-border-neutral flex justify-end">
                <button
                  type="button"
                  onClick={() => onTryFormula(item.exerciseId)}
                  className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 bg-surface-card text-emerald-forest border border-emerald-primary hover:bg-mint-soft px-4 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
                >
                  Coba di Playground
                </button>
              </footer>
            </article>
          ))}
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
