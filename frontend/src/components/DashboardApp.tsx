import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  Flame,
  Home,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { DashboardSummary, Goal, GoalPayload, GoalStatus, PeriodType, Priority } from '../types';
import { BananaIcon, BananaLogo } from './BananaLogo';
import { CalendarPeriodView } from './CalendarPeriodView';
import { GoalCard, PRIORITY_META, formatBrDate } from './GoalCard';
import { GoalFormModal } from './GoalFormModal';

type TabKey = 'overview' | 'goals' | 'calendar' | 'checklists';

interface DashboardAppProps {
  onGoLanding: () => void;
}

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function DashboardApp({ onGoLanding }: DashboardAppProps) {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [period, setPeriod] = useState<PeriodType>('week');
  const [referenceDate, setReferenceDate] = useState<string>(todayIso());

  const [goals, setGoals] = useState<Goal[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters for Goals tab
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | ''>('');
  const [statusFilter, setStatusFilter] = useState<GoalStatus | ''>('');
  const [sortBy, setSortBy] = useState('dueDate');

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  // Quick add checklist on checklists tab
  const [quickChecklistInputs, setQuickChecklistInputs] = useState<Record<number, string>>({});

  const fetchDashboardData = useCallback(async () => {
    setError(null);
    try {
      const [allGoalsRes, summaryRes] = await Promise.all([
        api.listGoals({ sortBy }),
        api.getSummary(period, referenceDate),
      ]);
      setGoals(allGoalsRes);
      setSummary(summaryRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados do dashboard.');
    } finally {
      setLoading(false);
    }
  }, [period, referenceDate, sortBy]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const filteredGoals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return goals.filter((g) => {
      if (priorityFilter && g.priority !== priorityFilter) return false;
      if (statusFilter && g.status !== statusFilter) return false;
      if (q) {
        const match =
          g.title.toLowerCase().includes(q) ||
          (g.description && g.description.toLowerCase().includes(q)) ||
          (g.category && g.category.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [goals, search, priorityFilter, statusFilter]);

  async function handleSaveGoal(payload: GoalPayload, existingId?: number) {
    if (existingId) {
      await api.updateGoal(existingId, payload);
    } else {
      await api.createGoal(payload);
    }
    await fetchDashboardData();
  }

  async function handleDeleteGoal(goalId: number) {
    const confirmed = window.confirm('Deseja realmente excluir esta meta e sua checklist?');
    if (!confirmed) return;
    await api.deleteGoal(goalId);
    await fetchDashboardData();
  }

  async function handleToggleChecklist(goalId: number, itemId: number, completed: boolean) {
    const updated = await api.patchChecklistItem(goalId, itemId, { completed });
    setGoals((prev) => prev.map((g) => (g.id === goalId ? updated : g)));
    const summaryRes = await api.getSummary(period, referenceDate);
    setSummary(summaryRes);
  }

  async function handleAddChecklist(goalId: number, title: string) {
    const updated = await api.addChecklistItem(goalId, title);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? updated : g)));
    const summaryRes = await api.getSummary(period, referenceDate);
    setSummary(summaryRes);
  }

  async function handleDeleteChecklist(goalId: number, itemId: number) {
    const updated = await api.deleteChecklistItem(goalId, itemId);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? updated : g)));
    const summaryRes = await api.getSummary(period, referenceDate);
    setSummary(summaryRes);
  }

  function openCreateModal() {
    setEditingGoal(null);
    setModalOpen(true);
  }

  function openEditModal(goal: Goal) {
    setEditingGoal(goal);
    setModalOpen(true);
  }

  const navItems: { key: TabKey; label: string; icon: typeof LayoutGrid }[] = [
    { key: 'overview', label: 'Visão geral', icon: LayoutGrid },
    { key: 'goals', label: 'Minhas metas', icon: Target },
    { key: 'calendar', label: 'Semanal / Mensal', icon: Calendar },
    { key: 'checklists', label: 'Checklists', icon: CheckSquare },
  ];

  const activeGoalsList = goals.filter((g) => g.status === 'ACTIVE');

  return (
    <div className="min-h-screen bg-[#FFFDF5] text-[#141414] flex flex-col lg:flex-row">
      {/* Desktop Sidebar Rail (BananaGoal aesthetic) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-[#141414]/10 p-5 justify-between sticky top-0 h-screen">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <BananaLogo onClick={onGoLanding} />
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#141414] text-white shadow-sm'
                      : 'text-[#52525B] hover:bg-[#FEF8D2]/70 hover:text-[#141414]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#FCE24C]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Mini motivational card */}
          <div className="bg-[#FCE24C] rounded-2xl p-4 border border-[#141414]/10">
            <p className="text-xs font-extrabold text-[#141414] flex items-center gap-1.5">
              <span>🍌</span>
              <span>Bora conquistar!</span>
            </p>
            <p className="text-[11px] font-medium text-[#141414]/80 mt-1 leading-relaxed">
              Divida metas grandes em passos curtos e veja seu progresso subir todos os dias.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-3 w-full bg-[#141414] text-white text-xs font-extrabold py-2 rounded-full hover:bg-[#27272A] cursor-pointer"
            >
              + Nova meta
            </button>
          </div>
        </div>

        {/* User Footer */}
        <div className="pt-4 border-t border-[#141414]/10 space-y-2">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-9 h-9 rounded-full bg-[#FCE24C] border border-[#141414]/20 flex items-center justify-center font-extrabold text-sm text-[#141414]">
              {user?.name?.charAt(0).toUpperCase() || 'B'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#141414] truncate">{user?.name}</p>
              <p className="text-[11px] text-[#71717A] truncate">{user?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onGoLanding}
              className="flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-xl bg-[#FAF9F5] hover:bg-[#F4F3EE] text-[#52525B] cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Início</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex items-center justify-center gap-1.5 text-xs font-bold py-2 rounded-xl bg-[#FAF9F5] hover:bg-red-50 hover:text-red-600 text-[#52525B] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="lg:hidden bg-[#FCE24C] px-4 py-3.5 flex items-center justify-between border-b border-[#141414]/10 sticky top-0 z-30">
        <BananaLogo onClick={onGoLanding} />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1 bg-[#141414] text-white text-xs font-bold px-3.5 py-2 rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova meta</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-[#141414] cursor-pointer"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Nav Pills */}
      <div className="lg:hidden bg-white border-b border-[#141414]/10 px-4 py-2 flex gap-1.5 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                active ? 'bg-[#141414] text-white' : 'bg-[#F4F3EE] text-[#52525B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Greeting Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#71717A]">
              Meu espaço
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141414] flex items-center gap-2">
              <span>
                {activeTab === 'overview' && 'Visão geral ✨'}
                {activeTab === 'goals' && 'Minhas metas 🎯'}
                {activeTab === 'calendar' && 'Agenda semanal e mensal 📅'}
                {activeTab === 'checklists' && 'Checklists em foco ✅'}
              </span>
            </h1>
            <p className="text-sm text-[#52525B] font-medium mt-0.5">
              Olá, <span className="font-bold text-[#141414]">{user?.name}</span> — olha só o
              quanto você já avançou.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Period Switcher (matches mockup Semana | Mês | Ano) */}
            {activeTab === 'overview' && (
              <div className="inline-flex items-center bg-white border border-[#141414]/10 p-1 rounded-full shadow-2xs">
                {(
                  [
                    { key: 'week', label: 'Semana' },
                    { key: 'month', label: 'Mês' },
                    { key: 'year', label: 'Ano' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setPeriod(p.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                      period === p.key
                        ? 'bg-[#141414] text-white'
                        : 'text-[#52525B] hover:text-[#141414]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={openCreateModal}
              className="hidden sm:inline-flex items-center gap-2 bg-[#141414] text-white text-xs font-extrabold px-5 py-2.5 rounded-full hover:bg-[#27272A] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4 text-[#FCE24C]" />
              <span>Nova meta</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-semibold rounded-2xl px-4 py-3 flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="underline font-bold text-xs cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 rounded-3xl bg-[#F4F3EE] animate-pulse border border-[#141414]/5"
              />
            ))}
          </div>
        ) : (
          <>
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && summary && (
              <div className="space-y-6">
                {/* KPI Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
                  {/* Signature Yellow Progress Card */}
                  <div className="lg:col-span-5 bg-[#FCE24C] rounded-3xl p-6 border border-[#141414]/12 card-soft-shadow flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#141414]/75">
                          Progresso geral ({summary.periodLabel})
                        </p>
                        <p className="text-4xl sm:text-5xl font-extrabold text-[#141414] mt-1">
                          {summary.overallProgress}%
                        </p>
                      </div>
                      <span className="w-10 h-10 rounded-2xl bg-white/75 flex items-center justify-center">
                        <BananaIcon className="w-6 h-6" />
                      </span>
                    </div>

                    <div className="mt-5">
                      <p className="text-xs font-bold text-[#141414]/80 mb-2">
                        {summary.overallProgress >= 70
                          ? 'Você está mandando super bem! 🔥'
                          : summary.overallProgress >= 40
                          ? 'Ótimo ritmo — continue um passo de cada vez ✨'
                          : 'Bora marcar o próximo passo hoje! 🍌'}
                      </p>
                      <div className="h-2.5 w-full bg-[#141414]/15 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#141414] rounded-full transition-all duration-700"
                          style={{ width: `${summary.overallProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Metas Concluídas */}
                  <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-[#141414]/10 card-soft-shadow flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#71717A]">
                        Metas concluídas
                      </p>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <p className="text-4xl font-extrabold text-[#141414] my-2">
                      {String(summary.completedGoals).padStart(2, '0')}
                    </p>
                    <p className="text-xs font-semibold text-[#52525B]">
                      De {summary.totalGoals} metas registradas • {summary.activeGoals} ativas
                    </p>
                  </div>

                  {/* Checklists Feitas */}
                  <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-[#141414]/10 card-soft-shadow flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#71717A] truncate">
                        Checklists
                      </p>
                      <CheckSquare className="w-4 h-4 text-[#141414] shrink-0" />
                    </div>
                    <p className="text-3xl font-extrabold text-[#141414] my-2">
                      {summary.completedChecklistItems}
                      <span className="text-base text-[#71717A] font-bold">
                        /{summary.totalChecklistItems}
                      </span>
                    </p>
                    <p className="text-[11px] font-semibold text-[#52525B]">Passos concluídos</p>
                  </div>

                  {/* Prazos & Alertas */}
                  <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-[#141414]/10 card-soft-shadow flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#71717A] truncate">
                        Prazos
                      </p>
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${
                          summary.overdueGoals > 0 ? 'text-red-500' : 'text-amber-500'
                        }`}
                      />
                    </div>
                    <div className="my-2 space-y-1">
                      <p className="text-xs font-extrabold text-red-600">
                        {summary.overdueGoals} atrasada{summary.overdueGoals === 1 ? '' : 's'}
                      </p>
                      <p className="text-xs font-extrabold text-[#141414]">
                        {summary.dueSoonGoals}{' '}
                        {summary.dueSoonGoals === 1 ? 'vence' : 'vencem'} em até 3d
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('calendar')}
                      className="text-[11px] font-extrabold text-[#141414] underline text-left cursor-pointer"
                    >
                      Ver agenda →
                    </button>
                  </div>
                </div>

                {/* Middle Row: Period Bar Activity + Priority Distribution */}
                <div className="grid lg:grid-cols-12 gap-5">
                  {/* Activity Chart by Period */}
                  <div className="lg:col-span-8 bg-white rounded-3xl p-5 sm:p-6 border border-[#141414]/10 card-soft-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-base font-extrabold text-[#141414]">
                          Entregas previstas ({summary.periodLabel})
                        </h2>
                        <p className="text-xs text-[#71717A]">
                          Metas com prazo final distribuídas por{' '}
                          {period === 'week' ? 'dia da semana' : period === 'month' ? 'dia do mês' : 'mês do ano'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('calendar')}
                        className="text-xs font-extrabold bg-[#FEF8D2] hover:bg-[#FCE24C] px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                      >
                        Abrir calendário
                      </button>
                    </div>

                    <div className="flex items-end gap-1.5 sm:gap-2 h-36 pt-4 overflow-x-auto">
                      {summary.dailyBuckets.map((bucket) => {
                        const maxDue = Math.max(
                          2,
                          ...summary.dailyBuckets.map((b) => b.dueCount)
                        );
                        const heightPct =
                          bucket.dueCount === 0
                            ? 8
                            : Math.max(22, Math.round((bucket.dueCount / maxDue) * 100));
                        const allDone =
                          bucket.dueCount > 0 && bucket.completedDueCount === bucket.dueCount;
                        return (
                          <div
                            key={bucket.date}
                            className="flex-1 min-w-[22px] flex flex-col items-center gap-1.5 h-full justify-end group"
                            title={`${bucket.label}: ${bucket.dueCount} prazo(s), ${bucket.completedDueCount} concluído(s)`}
                          >
                            {bucket.dueCount > 0 && (
                              <span className="text-[10px] font-extrabold text-[#141414]">
                                {bucket.dueCount}
                              </span>
                            )}
                            <div
                              className={`w-full max-w-[34px] rounded-t-xl transition-all duration-300 ${
                                bucket.dueCount === 0
                                  ? 'bg-[#F4F3EE]'
                                  : allDone
                                  ? 'bg-emerald-500'
                                  : 'bg-[#FCE24C] border border-[#141414]/20 group-hover:bg-[#141414]'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                            <span className="text-[10px] font-bold text-[#71717A] truncate">
                              {bucket.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Priority Breakdown Card */}
                  <div className="lg:col-span-4 bg-white rounded-3xl p-5 sm:p-6 border border-[#141414]/10 card-soft-shadow flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-extrabold text-[#141414]">
                          Prioridades ativas
                        </h2>
                        <Flame className="w-4 h-4 text-[#141414]" />
                      </div>

                      <div className="space-y-3.5">
                        {(
                          [
                            {
                              label: 'Prioridade Alta',
                              count: summary.highPriorityCount,
                              color: 'bg-red-500',
                              pill: 'bg-red-50 text-red-700',
                            },
                            {
                              label: 'Prioridade Média',
                              count: summary.mediumPriorityCount,
                              color: 'bg-[#FCE24C]',
                              pill: 'bg-[#FEF8D2] text-[#854D0E]',
                            },
                            {
                              label: 'Prioridade Baixa',
                              count: summary.lowPriorityCount,
                              color: 'bg-emerald-500',
                              pill: 'bg-emerald-50 text-emerald-700',
                            },
                          ] as const
                        ).map((row) => {
                          const totalActive = Math.max(1, summary.activeGoals);
                          const pct = Math.round((row.count / totalActive) * 100);
                          return (
                            <div key={row.label}>
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="font-bold text-[#141414]">{row.label}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${row.pill}`}
                                >
                                  {row.count} meta{row.count === 1 ? '' : 's'}
                                </span>
                              </div>
                              <div className="h-2 w-full bg-[#F4F3EE] rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${row.color}`}
                                  style={{ width: `${row.count > 0 ? Math.max(8, pct) : 0}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPriorityFilter('HIGH');
                        setActiveTab('goals');
                      }}
                      className="mt-5 w-full py-2.5 rounded-full bg-[#FAF9F5] hover:bg-[#FEF8D2] text-xs font-extrabold text-[#141414] border border-[#141414]/10 transition-colors cursor-pointer"
                    >
                      Focar nas prioridades altas →
                    </button>
                  </div>
                </div>

                {/* Active Goals Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-[#141414]">
                      Metas em andamento ({activeGoalsList.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('goals')}
                      className="text-xs font-extrabold text-[#141414] hover:underline cursor-pointer"
                    >
                      Ver todas ({goals.length}) →
                    </button>
                  </div>

                  {activeGoalsList.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-dashed border-[#141414]/20 p-10 text-center space-y-3">
                      <p className="text-3xl">🍌</p>
                      <h3 className="text-base font-extrabold text-[#141414]">
                        Tudo limpo por aqui!
                      </h3>
                      <p className="text-sm text-[#52525B] max-w-sm mx-auto">
                        Cadastre sua primeira meta pessoal com prazo, prioridade e checklist para
                        começar a acompanhar seu progresso.
                      </p>
                      <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 bg-[#141414] text-white text-xs font-extrabold px-5 py-2.5 rounded-full hover:bg-[#27272A] cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#FCE24C]" />
                        <span>Criar primeira meta</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {activeGoalsList.slice(0, 6).map((goal, idx) => (
                        <GoalCard
                          key={goal.id}
                          goal={goal}
                          defaultExpanded={idx === 0}
                          onEdit={openEditModal}
                          onDelete={handleDeleteGoal}
                          onToggleChecklist={handleToggleChecklist}
                          onAddChecklist={handleAddChecklist}
                          onDeleteChecklist={handleDeleteChecklist}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: GOALS MANAGER (CRUD + Filters + Priorities + Deadlines) */}
            {activeTab === 'goals' && (
              <div className="space-y-5">
                {/* Filter Bar */}
                <div className="bg-white rounded-3xl border border-[#141414]/10 p-4 card-soft-shadow grid sm:grid-cols-2 lg:grid-cols-12 gap-3">
                  <div className="lg:col-span-5 relative">
                    <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar por título, descrição ou categoria..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FAF9F5] border border-[#141414]/10 text-xs font-semibold focus:outline-none focus:border-[#141414] focus:bg-white"
                    />
                  </div>

                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value as Priority | '')}
                    className="lg:col-span-2 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#141414]/10 text-xs font-bold focus:outline-none focus:border-[#141414]"
                  >
                    <option value="">Todas prioridades</option>
                    <option value="HIGH">🔴 Alta</option>
                    <option value="MEDIUM">🟡 Média</option>
                    <option value="LOW">🟢 Baixa</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as GoalStatus | '')}
                    className="lg:col-span-2 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#141414]/10 text-xs font-bold focus:outline-none focus:border-[#141414]"
                  >
                    <option value="">Todos status</option>
                    <option value="ACTIVE">Em andamento</option>
                    <option value="COMPLETED">Concluídas</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="lg:col-span-3 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#141414]/10 text-xs font-bold focus:outline-none focus:border-[#141414]"
                  >
                    <option value="dueDate">Ordenar: Prazo mais próximo</option>
                    <option value="priority">Ordenar: Maior prioridade</option>
                    <option value="progress">Ordenar: Maior progresso</option>
                    <option value="recent">Ordenar: Mais recentes</option>
                  </select>
                </div>

                {filteredGoals.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-dashed border-[#141414]/20 p-10 text-center space-y-2">
                    <Sparkles className="w-6 h-6 mx-auto text-[#141414]" />
                    <p className="text-sm font-extrabold text-[#141414]">
                      Nenhuma meta encontrada com esses filtros.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setPriorityFilter('');
                        setStatusFilter('');
                      }}
                      className="text-xs font-bold underline cursor-pointer"
                    >
                      Limpar filtros
                    </button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {filteredGoals.map((goal) => (
                      <GoalCard
                        key={goal.id}
                        goal={goal}
                        onEdit={openEditModal}
                        onDelete={handleDeleteGoal}
                        onToggleChecklist={handleToggleChecklist}
                        onAddChecklist={handleAddChecklist}
                        onDeleteChecklist={handleDeleteChecklist}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: WEEKLY / MONTHLY CALENDAR */}
            {activeTab === 'calendar' && (
              <CalendarPeriodView
                period={period}
                referenceDate={referenceDate}
                summary={summary}
                allGoals={goals}
                onChangePeriod={(p) => setPeriod(p)}
                onNavigateDate={(d) => setReferenceDate(d)}
                onEditGoal={openEditModal}
                onCreateGoal={openCreateModal}
              />
            )}

            {/* TAB 4: CHECKLISTS FOCUS HUB */}
            {activeTab === 'checklists' && (
              <div className="grid md:grid-cols-2 gap-5">
                {goals.map((goal) => {
                  const pMeta = PRIORITY_META[goal.priority];
                  const draft = quickChecklistInputs[goal.id] || '';
                  return (
                    <div
                      key={goal.id}
                      className="bg-white rounded-3xl border border-[#141414]/10 p-5 card-soft-shadow flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{goal.icon}</span>
                              <h3 className="text-sm font-extrabold text-[#141414] truncate">
                                {goal.title}
                              </h3>
                            </div>
                            <p className="text-[11px] text-[#71717A] mt-0.5">
                              Prazo: {formatBrDate(goal.dueDate)} •{' '}
                              <span className="font-bold">{pMeta.label}</span>
                            </p>
                          </div>
                          <span className="text-xs font-extrabold bg-[#FCE24C] px-2.5 py-1 rounded-full shrink-0">
                            {goal.progress}%
                          </span>
                        </div>

                        <div className="h-2 w-full bg-[#F0EFEA] rounded-full overflow-hidden mb-4">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              goal.progress >= 100 ? 'bg-emerald-500' : 'bg-[#141414]'
                            }`}
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>

                        {goal.checklists.length === 0 ? (
                          <p className="text-xs text-[#71717A] italic mb-3">
                            Adicione passos abaixo para transformar esta meta em uma checklist!
                          </p>
                        ) : (
                          <ul className="space-y-2 mb-4">
                            {goal.checklists.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-center justify-between gap-2 bg-[#FAF9F5] rounded-xl px-3 py-2"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleChecklist(goal.id, item.id, !item.completed)
                                  }
                                  className="flex items-center gap-2.5 flex-1 text-left cursor-pointer min-w-0"
                                >
                                  <span
                                    className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                                      item.completed
                                        ? 'bg-[#141414] border-[#141414] text-[#FCE24C]'
                                        : 'bg-white border-[#141414]/30'
                                    }`}
                                  >
                                    {item.completed && <Check className="w-3 h-3 stroke-[3]" />}
                                  </span>
                                  <span
                                    className={`text-xs font-semibold truncate ${
                                      item.completed
                                        ? 'line-through text-[#71717A]'
                                        : 'text-[#141414]'
                                    }`}
                                  >
                                    {item.title}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteChecklist(goal.id, item.id)}
                                  className="text-[#71717A] hover:text-red-600 p-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!draft.trim()) return;
                          await handleAddChecklist(goal.id, draft.trim());
                          setQuickChecklistInputs((prev) => ({ ...prev, [goal.id]: '' }));
                        }}
                        className="flex gap-2 pt-2 border-t border-[#141414]/6"
                      >
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setQuickChecklistInputs((prev) => ({
                              ...prev,
                              [goal.id]: e.target.value,
                            }))
                          }
                          placeholder="Adicionar novo passo..."
                          className="flex-1 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-xs font-medium focus:outline-none focus:border-[#141414] focus:bg-white"
                        />
                        <button
                          type="submit"
                          disabled={!draft.trim()}
                          className="bg-[#141414] text-white text-xs font-bold px-3.5 py-2 rounded-xl hover:bg-[#27272A] disabled:opacity-50 cursor-pointer"
                        >
                          +
                        </button>
                      </form>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <GoalFormModal
        open={modalOpen}
        goal={editingGoal}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveGoal}
      />
    </div>
  );
}
