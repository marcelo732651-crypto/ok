import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Shield, User } from 'lucide-react';
import type { UserProfile } from '../shared/types';
import { createDefaultAvatar } from '../shared/catalog';
import { AvatarMiniPreview } from './AvatarMiniPreview';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthScreenProps {
  onSuccess: (token: string, user: UserProfile) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'claim'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [genderTouched, setGenderTouched] = useState(false);
  const [adminUsername, setAdminUsername] = useState('humilde1');
  const [adminNeedsSetup, setAdminNeedsSetup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((d: { adminUsername?: string; adminNeedsSetup?: boolean }) => {
        if (d.adminUsername) setAdminUsername(d.adminUsername);
        setAdminNeedsSetup(Boolean(d.adminNeedsSetup));
      })
      .catch(() => {});
  }, []);

  const previewAppearance = useMemo(
    () => createDefaultAvatar(gender === 'F' ? 1 : 0, gender),
    [gender]
  );

  const handleSelectGender = (g: 'M' | 'F') => {
    setGender(g);
    setGenderTouched(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint =
        mode === 'claim'
          ? '/api/auth/claim-admin'
          : mode === 'register'
            ? '/api/auth/register'
            : '/api/auth/login';
      const body =
        mode === 'claim'
          ? { password, gender }
          : mode === 'register'
            ? { username: username.trim(), password, gender }
            : genderTouched
              ? { username: username.trim(), password, gender }
              : { username: username.trim(), password };
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Não foi possível entrar.');
        return;
      }
      onSuccess(data.token, data.user);
    } catch {
      setError('Falha de conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#07080d]/72 overflow-y-auto">
      <div className="w-full max-w-[740px] bg-[#0e1018] border border-white/12 rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[290px_1fr]">
        {/* Live 3D Avatar Preview column */}
        <div className="bg-[#090b12] border-b md:border-b-0 md:border-r border-white/8 p-4 flex flex-col items-center justify-between gap-3">
          <div className="w-full flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Seu personagem
            </span>
            <span className="text-[11px] font-semibold text-amber-300">
              {gender === 'F' ? 'Menina' : 'Menino'}
            </span>
          </div>

          <AvatarMiniPreview
            appearance={previewAppearance}
            focus="full"
            className="w-full h-[210px] md:h-[310px]"
          />

          <div className="w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSelectGender('M')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                gender === 'M'
                  ? 'border-[#e5a93c] bg-[#e5a93c] text-zinc-950'
                  : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              Menino
            </button>
            <button
              type="button"
              onClick={() => handleSelectGender('F')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                gender === 'F'
                  ? 'border-[#e5a93c] bg-[#e5a93c] text-zinc-950'
                  : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              Menina
            </button>
          </div>
        </div>

        {/* Auth Form column */}
        <div className="p-6 md:p-7 flex flex-col justify-between">
          <div>
            <div className="mb-5">
              <div className="flex items-start justify-between gap-3">
                <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
                  Clube Noite
                </h1>
                <PWAInstallButton compact />
              </div>
              <p className="mt-1.5 text-sm text-zinc-400">
                Balada social 3D · 3 cabines de DJ · telão de clipes · loja VIP
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-black/40 border border-white/8 rounded-lg mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#e5a93c] text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#e5a93c] text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Criar Conta
              </button>
              {adminNeedsSetup && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('claim');
                    setError('');
                  }}
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'claim'
                      ? 'bg-[#e5a93c] text-zinc-950'
                      : 'text-amber-300 hover:text-amber-200'
                  }`}
                >
                  Ativar ADM
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'claim' ? (
                <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-400/25 text-xs text-amber-100 leading-relaxed">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-300 mb-1">
                    <Shield className="w-3.5 h-3.5" />
                    Primeiro acesso de Administrador
                  </div>
                  Defina a senha para ativar a conta <span className="font-semibold">{adminUsername}</span> com acesso total gratuito. Após salvar, este formulário é bloqueado automaticamente.
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Login
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Seu usuário"
                      required
                      autoComplete="username"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  {mode === 'claim' ? `Nova senha de ${adminUsername}` : 'Senha'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    required
                    minLength={4}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/25 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading
                  ? 'Conectando...'
                  : mode === 'claim'
                    ? `Ativar Administrador (${adminUsername})`
                    : mode === 'register'
                      ? 'Criar conta e entrar na pista'
                      : 'Entrar na balada'}
              </button>
            </form>
          </div>

          <div className="mt-5 pt-4 border-t border-white/8 text-[11px] text-zinc-500 flex items-center justify-between gap-2">
            <span>Contas novas ganham 1.200 C$ grátis</span>
            <span className="font-mono-num">ADM: {adminUsername}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
