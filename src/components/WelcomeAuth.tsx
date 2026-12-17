import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  LayoutGrid,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface WelcomeAuthProps {
  onAuthSuccess?: () => void;
}

type AuthMode = 'login' | 'register';

const HIGHLIGHT_POINTS = [
  'Simulasi tabel & formula interaktif',
  'Materi bertahap: Dasar, Mahir, hingga Expert',
  'Simpan progres, XP, dan badge portofolio',
];

export function WelcomeAuth({ onAuthSuccess }: WelcomeAuthProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetMessages = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetMessages();

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        onAuthSuccess?.();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim() || cleanEmail.split('@')[0],
            },
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (data.session) {
          onAuthSuccess?.();
        } else {
          setSuccessMsg(
            'Akun berhasil dibuat! Silakan cek inbox email Anda untuk konfirmasi sebelum masuk.'
          );
        }
      }
    } catch {
      setErrorMsg('Terjadi kesalahan koneksi ke layanan autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      {/* Minimal Brand Top Bar */}
      <header className="bg-emerald-deep text-on-emerald-deep border-b border-emerald-forest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-sm bg-emerald-primary text-on-emerald-primary flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg font-semibold tracking-tight text-on-emerald-deep whitespace-nowrap">
              ExcelMastery
            </span>
          </div>
        </div>
      </header>

      {/* Main Split Content (Desktop) / Stacked (Mobile) */}
      <main className="flex-1 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Side: Hero / Value Proposition */}
            <section
              aria-labelledby="welcome-hero-title"
              className="lg:col-span-7 flex flex-col gap-5 sm:gap-6 min-w-0"
            >
              <div className="flex flex-col gap-3 sm:gap-4">
                <span className="inline-flex items-center self-start bg-mint-tint text-on-mint-tint px-3 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap">
                  Kurikulum 12 Minggu • Gratis
                </span>

                <h1
                  id="welcome-hero-title"
                  className="font-headline text-[28px] leading-[36px] sm:text-[38px] sm:leading-[46px] lg:text-[44px] lg:leading-[52px] font-extrabold tracking-tight text-emerald-deep text-balance"
                >
                  Kuasai Microsoft Excel dari Nol sampai Mahir dalam 3 Bulan.
                </h1>

                <p className="font-body text-base sm:text-lg leading-relaxed text-on-surface-muted max-w-2xl text-pretty">
                  Latihan rumus interaktif langsung di browser, studi kasus
                  bisnis nyata, dan pantau progres belajarmu setiap hari.
                </p>
              </div>

              <ul className="flex flex-col gap-3 pt-1">
                {HIGHLIGHT_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 font-body text-sm sm:text-base text-on-surface"
                  >
                    <span className="w-7 h-7 rounded-sm bg-mint-soft border border-mint-tint text-emerald-primary flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-medium">{point}</span>
                  </li>
                ))}
              </ul>

              {/* Subtle Footer Credit */}
              <div className="pt-5 mt-1 border-t border-border-neutral flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="font-body text-xs sm:text-sm text-on-surface-muted">
                  Oleh Alif Rahmadian | Excel &amp; Bisnis Digital
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="https://instagram.com/alifrahmadian.id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-sm bg-surface-card border border-border-neutral text-emerald-forest hover:border-emerald-primary hover:bg-mint-soft font-label text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>@alifrahmadian.id</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://lynk.id/alifrahmadian"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-sm bg-mint-soft border border-mint-tint text-emerald-deep hover:bg-mint-tint font-label text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Template di Lynk.id</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>

            {/* Right Side: Auth Card */}
            <section
              aria-label="Autentikasi Akun"
              className="lg:col-span-5 w-full min-w-0"
            >
              <div className="bg-surface-card border border-border-neutral rounded-lg overflow-hidden shadow-sm">
                <div className="bg-emerald-deep text-on-emerald-deep px-6 py-4 border-b border-emerald-forest">
                  <h2 className="font-headline text-lg font-bold">
                    {mode === 'login'
                      ? 'Masuk ke ExcelMastery'
                      : 'Daftar Akun ExcelMastery'}
                  </h2>
                  <p className="font-body text-xs text-mint-tint mt-0.5">
                    Simpan progres latihan, XP, dan badge portofoliomu.
                  </p>
                </div>

                <div className="p-6 flex flex-col gap-5">
                  {/* Tabs: Masuk / Daftar Akun */}
                  <div
                    role="tablist"
                    aria-label="Mode Autentikasi"
                    className="grid grid-cols-2 gap-1 bg-surface border border-border-neutral p-1 rounded-sm"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'login'}
                      onClick={() => {
                        setMode('login');
                        resetMessages();
                      }}
                      className={`min-h-[40px] sm:min-h-0 py-2 rounded-xs font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        mode === 'login'
                          ? 'bg-emerald-primary text-on-emerald-primary'
                          : 'text-on-surface-muted hover:text-on-surface'
                      }`}
                    >
                      Masuk
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'register'}
                      onClick={() => {
                        setMode('register');
                        resetMessages();
                      }}
                      className={`min-h-[40px] sm:min-h-0 py-2 rounded-xs font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        mode === 'register'
                          ? 'bg-emerald-primary text-on-emerald-primary'
                          : 'text-on-surface-muted hover:text-on-surface'
                      }`}
                    >
                      Daftar Akun
                    </button>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-sm bg-danger-soft border border-danger-border text-on-danger-soft flex items-start gap-2 text-xs font-body"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div
                      role="status"
                      className="p-3 rounded-sm bg-mint-soft border border-emerald-primary text-on-mint-soft flex items-start gap-2 text-xs font-body"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-primary shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {mode === 'register' && (
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="welcome-auth-fullname"
                          className="font-label text-xs font-semibold text-on-surface"
                        >
                          Nama Lengkap
                        </label>
                        <div className="relative flex items-center">
                          <User
                            className="w-4 h-4 text-on-surface-muted absolute left-3 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="welcome-auth-fullname"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Nama lengkap Anda"
                            className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="welcome-auth-email"
                        className="font-label text-xs font-semibold text-on-surface"
                      >
                        Email
                      </label>
                      <div className="relative flex items-center">
                        <Mail
                          className="w-4 h-4 text-on-surface-muted absolute left-3 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="welcome-auth-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nama@email.com"
                          className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="welcome-auth-password"
                        className="font-label text-xs font-semibold text-on-surface"
                      >
                        Kata Sandi
                      </label>
                      <div className="relative flex items-center">
                        <Lock
                          className="w-4 h-4 text-on-surface-muted absolute left-3 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="welcome-auth-password"
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimal 6 karakter"
                          className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-1 w-full min-h-[44px] bg-emerald-primary text-on-emerald-primary hover:bg-emerald-forest hover:text-on-emerald-forest disabled:opacity-60 py-2.5 px-4 rounded-sm font-label text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {loading
                        ? 'Memproses...'
                        : mode === 'login'
                          ? 'Masuk Sekarang'
                          : 'Daftar Akun'}
                    </button>
                  </form>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
