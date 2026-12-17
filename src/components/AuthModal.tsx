import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Lock,
  Mail,
  User,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  promptMessage?: string | null;
  onClose: () => void;
  onSuccess?: () => void;
}

type AuthMode = 'login' | 'register';

export function AuthModal({
  isOpen,
  promptMessage,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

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
        onSuccess?.();
        onClose();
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
          onSuccess?.();
          onClose();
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-surface-card border border-border-neutral rounded-lg w-full max-w-md overflow-hidden shadow-lg">
        {/* Emerald Header */}
        <div className="bg-emerald-deep text-on-emerald-deep px-6 py-4 flex items-center justify-between gap-4 border-b border-emerald-forest">
          <div>
            <h2
              id="auth-modal-title"
              className="font-headline text-lg font-bold"
            >
              {mode === 'login'
                ? 'Masuk ke ExcelMastery'
                : 'Daftar Akun ExcelMastery'}
            </h2>
            <p className="font-body text-xs text-mint-tint">
              Simpan progres latihan dan XP Anda ke akun Supabase.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1.5 rounded-sm text-mint-tint hover:bg-emerald-forest hover:text-on-emerald-deep transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          {promptMessage && (
            <div
              role="status"
              className="p-3 rounded-sm bg-mint-soft border border-emerald-primary text-on-mint-soft flex items-start gap-2 text-xs font-body"
            >
              <Info
                className="w-4 h-4 text-emerald-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{promptMessage}</span>
            </div>
          )}

          {/* Login / Register Switcher */}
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
              className={`py-2 rounded-xs font-label text-xs font-semibold transition-colors cursor-pointer ${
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
              className={`py-2 rounded-xs font-label text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-emerald-primary text-on-emerald-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Daftar
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-sm bg-danger-soft border border-danger-border text-on-danger-soft flex items-start gap-2 text-xs font-body"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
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
                  htmlFor="auth-fullname"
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
                    id="auth-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="w-full pl-9 pr-3 py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-email"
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
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-9 pr-3 py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-password"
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
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-9 pr-3 py-2 bg-surface-card border border-border-neutral rounded-sm font-body text-sm text-on-surface focus:outline-none focus:border-emerald-primary focus:ring-1 focus:ring-emerald-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full bg-emerald-primary text-on-emerald-primary hover:bg-emerald-forest hover:text-on-emerald-forest disabled:opacity-60 py-2.5 px-4 rounded-sm font-label text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading
                ? 'Memproses...'
                : mode === 'login'
                  ? 'Masuk Sekarang'
                  : 'Buat Akun'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
