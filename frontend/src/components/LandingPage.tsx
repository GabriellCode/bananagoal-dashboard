import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckSquare,
  LayoutGrid,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  User,
} from 'lucide-react';
import { BananaIcon, BananaLogo } from './BananaLogo';

interface LandingPageProps {
  onOpenDashboard: () => void;
  isAuthenticated: boolean;
}

const FAQ_ITEMS = [
  {
    q: 'Para quem é o BananaGoal?',
    a: 'Para estudantes, profissionais e qualquer pessoa que queira tirar planos do papel com leveza. Você organiza estudos, saúde, finanças e projetos pessoais em um painel limpo, com prioridades, prazos e checklists.',
  },
  {
    q: 'Preciso ter uma meta enorme para começar?',
    a: 'De jeito nenhum! O BananaGoal foi feito justamente para valorizar pequenos passos. Você pode começar com uma meta semanal simples, dividir em 3 itens de checklist e acompanhar sua barra de progresso crescer dia após dia.',
  },
  {
    q: 'O que posso acompanhar no dashboard?',
    a: 'Você acompanha o percentual de progresso geral com barras dinâmicas, metas concluídas, checklists interativas, prioridades (Alta, Média e Baixa), alertas de prazos próximos ou atrasados e visualizações completas por Semana, Mês e Ano.',
  },
  {
    q: 'Meus dados ficam protegidos?',
    a: 'Sim! Todo o backend utiliza Java com Spring Boot Security, senhas criptografadas com BCrypt, autenticação stateless via JWT e persistência segura em banco PostgreSQL.',
  },
];

const PREVIEW_PERIODS = {
  week: {
    label: 'Semana',
    progress: 72,
    completed: '08',
    goals: [
      { icon: '📚', title: 'Estudar para as provas', sub: '4 de 5 passos concluídos', pct: 80 },
      { icon: '🏃', title: 'Movimentar o corpo', sub: '3 treinos por semana', pct: 55 },
    ],
  },
  month: {
    label: 'Mês',
    progress: 68,
    completed: '14',
    goals: [
      { icon: '💰', title: 'Organizar finanças do mês', sub: '2 de 3 etapas feitas', pct: 67 },
      { icon: '📖', title: 'Ler hábitos atômicos', sub: '15 páginas por dia', pct: 50 },
    ],
  },
  year: {
    label: 'Ano',
    progress: 81,
    completed: '32',
    goals: [
      { icon: '🚀', title: 'Portfólio Full Stack no ar', sub: 'Java + React + PostgreSQL', pct: 90 },
      { icon: '✈️', title: 'Planejar viagem de férias', sub: 'Roteiro e orçamento', pct: 60 },
    ],
  },
} as const;

export function LandingPage({ onOpenDashboard, isAuthenticated }: LandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewPeriod, setPreviewPeriod] = useState<'week' | 'month' | 'year'>('week');

  const previewData = PREVIEW_PERIODS[previewPeriod];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#141414]">
      {/* HERO SECTION */}
      <header className="bg-[#FCE24C] relative overflow-hidden">
        {/* Navbar */}
        <nav className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex items-center justify-between">
          <BananaLogo />

          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#141414]/85">
            <a href="#beneficios" className="hover:text-[#141414] transition-colors">
              Benefícios
            </a>
            <a href="#como-funciona" className="hover:text-[#141414] transition-colors">
              Como funciona
            </a>
            <a href="#perguntas" className="hover:text-[#141414] transition-colors">
              Perguntas
            </a>
          </div>

          <button
            type="button"
            onClick={onOpenDashboard}
            className="inline-flex items-center gap-2 bg-[#141414] text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-[#27272A] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
          >
            <span>{isAuthenticated ? 'Ir para o dashboard' : 'Ver o dashboard'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </nav>

        {/* Hero Content */}
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-20 lg:pt-12 lg:pb-24 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 border border-[#141414]/80 bg-[#FCE24C] rounded-full px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#141414]" />
              <span>Metas leves, resultados reais</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-[#141414]">
              Sua próxima
              <br />
              conquista
              <br />
              começa{' '}
              <span className="inline-block bg-white px-3.5 py-0.5 rounded-xl shadow-[0_6px_20px_rgba(20,20,20,0.08)]">
                agora.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#141414]/80 max-w-md leading-relaxed font-medium">
              Organize seus planos, acompanhe seu progresso e transforme pequenas ações em grandes
              vitórias. Tudo no seu ritmo, sem complicação.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-2.5 bg-[#141414] text-white font-semibold px-6 py-3.5 rounded-full hover:bg-[#27272A] active:scale-[0.98] transition-all cursor-pointer shadow-md"
              >
                <span>Explorar o dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#como-funciona"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#141414] border-b-2 border-[#141414] pb-0.5 hover:opacity-75 transition-opacity"
              >
                <span>Como funciona</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <p className="flex items-center gap-2 text-xs font-semibold text-[#141414]/75 pt-2">
              <span>✨</span>
              <span>Um passo de cada vez também é progresso.</span>
            </p>
          </div>

          {/* Right Column: Interactive Tilted Tablet Preview */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            {/* Decorative dashed circle */}
            <div
              className="hidden sm:block absolute -top-5 -right-4 w-24 h-24 rounded-full border-2 border-dashed border-[#141414]/35 pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative w-full max-w-[460px] transform lg:rotate-[1.8deg] hover:rotate-0 transition-transform duration-500">
              {/* Tablet Frame */}
              <div className="bg-white rounded-[28px] border-[4px] border-[#141414] tablet-shadow overflow-hidden">
                <div className="grid grid-cols-[54px_1fr] min-h-[370px]">
                  {/* Mini Sidebar Rail */}
                  <div className="bg-[#FAF9F5] border-r border-[#141414]/8 py-4 flex flex-col items-center gap-4">
                    <BananaIcon className="w-7 h-7" />
                    <div className="w-9 h-9 rounded-xl bg-[#141414] text-[#FCE24C] flex items-center justify-center shadow-sm">
                      <LayoutGrid className="w-4 h-4" />
                    </div>
                    <div className="w-9 h-9 rounded-xl text-[#141414]/45 flex items-center justify-center">
                      <CheckSquare className="w-4 h-4" />
                    </div>
                    <div className="w-9 h-9 rounded-xl text-[#141414]/45 flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="mt-auto w-8 h-8 rounded-full bg-[#FEF8D2] text-[#141414] flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Mini Dashboard Body */}
                  <div className="p-5 flex flex-col justify-between bg-white">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-[10px] font-bold tracking-widest uppercase text-[#71717A]">
                            Meu espaço
                          </p>
                          <h2 className="text-lg font-extrabold text-[#141414] flex items-center gap-1.5">
                            <span>Visão geral</span>
                            <span>✨</span>
                          </h2>
                          <p className="text-[11px] text-[#71717A] font-medium">
                            Olha só o quanto você já avançou
                          </p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-[#FEF8D2] flex items-center justify-center text-sm">
                          ☀️
                        </div>
                      </div>

                      {/* KPI Cards */}
                      <div className="grid grid-cols-12 gap-3 mt-4">
                        <div className="col-span-7 bg-[#FCE24C] rounded-2xl p-3.5">
                          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#141414]/75">
                            Progresso geral
                          </p>
                          <p className="text-2xl font-extrabold text-[#141414] mt-0.5">
                            {previewData.progress}%
                          </p>
                          <p className="text-[10px] font-medium text-[#141414]/75 mb-2">
                            Você está indo super bem!
                          </p>
                          <div className="h-1.5 w-full bg-[#141414]/15 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#141414] rounded-full transition-all duration-500"
                              style={{ width: `${previewData.progress}%` }}
                            />
                          </div>
                        </div>

                        <div className="col-span-5 bg-[#F6F5F0] rounded-2xl p-3.5 flex flex-col justify-between">
                          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#71717A]">
                            Metas concluídas
                          </p>
                          <p className="text-2xl font-extrabold text-[#141414]">
                            {previewData.completed}
                          </p>
                          <p className="text-[10px] font-semibold text-[#52525B]">
                            Conquistas na trilha 🔥
                          </p>
                        </div>
                      </div>

                      {/* Active Goals */}
                      <div className="mt-4">
                        <p className="text-[11px] font-bold text-[#141414] mb-2">
                          Metas em andamento
                        </p>
                        <div className="space-y-2.5">
                          {previewData.goals.map((g) => (
                            <div
                              key={g.title}
                              className="bg-[#FAF9F5] rounded-xl p-2.5 border border-[#141414]/5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="w-7 h-7 rounded-lg bg-[#FEF8D2] flex items-center justify-center text-sm shrink-0">
                                    {g.icon}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#141414] truncate">
                                      {g.title}
                                    </p>
                                    <p className="text-[10px] text-[#71717A] truncate">{g.sub}</p>
                                  </div>
                                </div>
                                <span className="text-xs font-extrabold text-[#141414]">
                                  {g.pct}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full bg-[#E4E4E7] rounded-full overflow-hidden mt-2">
                                <div
                                  className="h-full bg-[#141414] rounded-full transition-all duration-500"
                                  style={{ width: `${g.pct}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Period Switcher inside preview */}
                    <div className="mt-4 pt-2 flex items-center justify-between">
                      <div className="inline-flex items-center bg-[#F4F3EE] p-1 rounded-full gap-1">
                        {(['week', 'month', 'year'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPreviewPeriod(p)}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                              previewPeriod === p
                                ? 'bg-[#141414] text-white'
                                : 'text-[#52525B] hover:text-[#141414]'
                            }`}
                          >
                            {PREVIEW_PERIODS[p].label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={onOpenDashboard}
                        className="text-[11px] font-bold text-[#141414] hover:underline cursor-pointer"
                      >
                        Abrir →
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Sticker Pill */}
              <div className="absolute -bottom-4 -right-2 sm:-right-4 bg-white border-2 border-[#141414] sticker-shadow rounded-full px-4 py-1.5 text-xs font-extrabold text-[#141414] flex items-center gap-1.5 rotate-[-2deg]">
                <span>🍌</span>
                <span>Bora conquistar!</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* SECTION 2: BENEFÍCIOS */}
      <section id="beneficios" className="bg-[#FFFDF5] py-20 sm:py-24">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <p className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#71717A]">
              Do plano à prática
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141414]">
              Mais clareza para chegar lá.
            </h2>
            <p className="text-sm sm:text-base text-[#52525B] font-medium">
              Seu cantinho para dar direção às ideias e enxergar cada avanço, por menor que pareça.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {[
              {
                icon: Target,
                title: 'Metas com foco',
                desc: 'Tire seus objetivos da cabeça e coloque tudo em uma visão simples, com prioridades, prazos e checklists.',
              },
              {
                icon: TrendingUp,
                title: 'Progresso visível',
                desc: 'Veja o caminho percorrido em barras dinâmicas e acompanhe sua evolução semanal ou mensal sem perder o ritmo.',
              },
              {
                icon: Sparkles,
                title: 'Vitórias que contam',
                desc: 'De uma tarefa concluída a uma grande conquista: cada passo marcado na checklist merece ser reconhecido.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-3xl p-7 border border-[#141414]/6 card-soft-shadow hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#FCE24C] flex items-center justify-center text-[#141414] mb-5">
                  <item.icon className="w-5 h-5 stroke-[2.3]" />
                </div>
                <h3 className="text-lg font-extrabold text-[#141414] mb-2">{item.title}</h3>
                <p className="text-sm text-[#52525B] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: COMO FUNCIONA */}
      <section id="como-funciona" className="bg-white py-20 sm:py-24">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid md:grid-cols-12 gap-12 items-center">
          {/* Photo with yellow offset card */}
          <div className="md:col-span-6 relative">
            <div className="relative max-w-[400px] mx-auto">
              {/* Yellow accent offset shape */}
              <div
                className="absolute inset-0 translate-x-3 translate-y-3 bg-[#FCE24C] rounded-3xl"
                aria-hidden="true"
              />
              <img
                src="/hero-study.jpg"
                alt="Pessoa escrevendo suas metas pessoais em um caderno com sorriso leve"
                className="relative w-full aspect-square object-cover rounded-3xl border border-[#141414]/10 shadow-md"
              />

              {/* Floating white badge */}
              <div className="absolute -bottom-4 -right-3 sm:right-2 bg-white rounded-2xl px-4 py-3 shadow-lg border border-[#141414]/8 max-w-[230px]">
                <p className="text-xs font-extrabold text-[#141414] flex items-center gap-1.5">
                  <span>✨</span>
                  <span>Pequenos passos, grandes planos</span>
                </p>
                <p className="text-[11px] text-[#71717A] font-medium mt-0.5">
                  Seu futuro começa hoje.
                </p>
              </div>
            </div>
          </div>

          {/* 3 Steps */}
          <div className="md:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#71717A]">
                Feito para a vida real
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-[#141414]">
                Seus sonhos merecem um plano possível.
              </h2>
              <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
                Entre aulas, trabalho e mil ideias, nem sempre é fácil manter o foco. O BananaGoal
                ajuda você a encontrar um jeito mais leve de seguir em frente.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              {[
                {
                  num: '1',
                  title: 'Escolha o que importa',
                  desc: 'Defina metas pessoais com prioridade e prazo que façam sentido para sua rotina.',
                },
                {
                  num: '2',
                  title: 'Divida em pequenos passos',
                  desc: 'Transforme objetivos grandes em checklists práticas que cabem na sua semana.',
                },
                {
                  num: '3',
                  title: 'Acompanhe e comemore',
                  desc: 'Visualize seu avanço semanal e mensal e celebre cada barra chegando a 100%.',
                },
              ].map((step) => (
                <div key={step.num} className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#FCE24C] text-[#141414] font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5">
                    {step.num}
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#141414]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#52525B] mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: FAQ */}
      <section id="perguntas" className="bg-[#FFFDF5] py-20 sm:py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="text-center space-y-3 mb-12">
            <p className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#71717A]">
              Dúvidas frequentes
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141414]">
              Rapidinho, a gente explica.
            </h2>
          </div>

          <div className="divide-y divide-[#141414]/10 border-t border-b border-[#141414]/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-base font-bold text-[#141414] group-hover:opacity-75 transition-opacity">
                      {item.q}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shrink-0 ${
                        isOpen ? 'bg-[#FCE24C] rotate-45' : 'bg-transparent'
                      }`}
                    >
                      <Plus className="w-4 h-4 text-[#141414]" />
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-sm text-[#52525B] leading-relaxed mt-3 pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: FINAL CTA */}
      <section className="bg-[#FCE24C] py-20 sm:py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <p className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#141414]/70">
            Vamos nessa?
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-[#141414]">
            O melhor momento para
            <br />
            começar é o seu.
          </h2>
          <p className="text-sm sm:text-base text-[#141414]/80 font-medium">
            Inspire-se, escolha uma meta e dê o primeiro passo.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-2.5 bg-[#141414] text-white font-semibold px-7 py-3.5 rounded-full hover:bg-[#27272A] active:scale-[0.98] transition-all cursor-pointer shadow-md"
            >
              <span>{isAuthenticated ? 'Abrir meu dashboard' : 'Conhecer o dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#141414] text-white py-9">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BananaLogo variant="light" />
          <div className="flex items-center gap-6 text-xs font-medium text-white/65">
            <a href="#beneficios" className="hover:text-white transition-colors">
              Benefícios
            </a>
            <a href="#como-funciona" className="hover:text-white transition-colors">
              Como funciona
            </a>
            <a href="#perguntas" className="hover:text-white transition-colors">
              Perguntas
            </a>
          </div>
          <p className="text-xs text-white/60">Feito para quem não para de sonhar ✨</p>
        </div>
      </footer>
    </div>
  );
}
