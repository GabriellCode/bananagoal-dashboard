import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Mail, ShieldCheck, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BananaLogo } from './BananaLogo';

interface AuthScreenProps {
  onBackHome: () => void;
  onSuccess: () => void;
}

export function AuthScreen({ onBackHome, onSuccess }: AuthScreenProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível autenticar.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setSubmitting(true);
    try {
      await login('demo@bananagoal.app', 'banana123');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao entrar na conta demo.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FCE24C] flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 flex items-center justify-between">
        <BananaLogo onClick={onBackHome} />
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#141414] hover:opacity-75 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para início</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-white rounded-[28px] border-[3px] border-[#141414] tablet-shadow p-7 sm:p-9">
          <div className="inline-flex items-center gap-1.5 bg-[#FEF8D2] border border-[#141414]/15 rounded-full px-3 py-1 text-[11px] font-bold text-[#141414] mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Protegido por Spring Security + JWT</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141414]">
            {mode === 'login' ? 'Bem-vindo de volta ✨' : 'Crie sua conta 🚀'}
          </h1>
          <p className="text-sm text-[#52525B] mt-1.5">
            {mode === 'login'
              ? 'Entre para acompanhar suas metas, checklists e prazos.'
              : 'Comece agora a organizar suas metas semanais e mensais.'}
          </p>

          {/* Toggle */}
          <div className="grid grid-cols-2 bg-[#F4F3EE] p-1 rounded-2xl mt-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'login' ? 'bg-[#141414] text-white' : 'text-[#52525B]'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                mode === 'register' ? 'bg-[#141414] text-white' : 'text-[#52525B]'
              }`}
            >
              Criar conta
            </button>
          </div>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 mt-5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">Nome</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm font-medium focus:outline-none focus:border-[#141414] focus:bg-white transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">E-mail</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm font-medium focus:outline-none focus:border-[#141414] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">Senha</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm font-medium focus:outline-none focus:border-[#141414] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#141414] text-white font-bold text-sm py-3 rounded-full hover:bg-[#27272A] disabled:opacity-60 transition-all cursor-pointer mt-2"
            >
              <span>
                {submitting
                  ? 'Conectando...'
                  : mode === 'login'
                  ? 'Entrar no dashboard'
                  : 'Criar conta e começar'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* 1-Click Demo Access */}
          <div className="mt-6 pt-5 border-t border-[#141414]/10">
            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="w-full flex items-center justify-center gap-2 bg-[#FEF8D2] hover:bg-[#FCE24C] border border-[#141414]/20 text-[#141414] font-bold text-xs py-2.5 px-4 rounded-full transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explorar com conta demo (demo@bananagoal.app)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
