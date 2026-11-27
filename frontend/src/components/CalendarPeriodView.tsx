import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { DashboardSummary, Goal, PeriodType } from '../types';
import { PRIORITY_META, formatBrDate } from './GoalCard';

interface CalendarPeriodViewProps {
  period: PeriodType;
  referenceDate: string;
  summary: DashboardSummary | null;
  allGoals: Goal[];
  onChangePeriod: (p: PeriodType) => void;
  onNavigateDate: (newIso: string) => void;
  onEditGoal: (goal: Goal) => void;
  onCreateGoal: () => void;
}

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function parseIso(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function toIso(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayIso() {
  return toIso(new Date());
}

export function CalendarPeriodView({
  period,
  referenceDate,
  summary,
  allGoals,
  onChangePeriod,
  onNavigateDate,
  onEditGoal,
  onCreateGoal,
}: CalendarPeriodViewProps) {
  const activePeriod: 'week' | 'month' = period === 'month' ? 'month' : 'week';
  const [selectedDay, setSelectedDay] = useState<string>(todayIso());
  const today = todayIso();

  function stepPeriod(direction: -1 | 1) {
    const dt = parseIso(referenceDate);
    if (activePeriod === 'week') {
      dt.setDate(dt.getDate() + direction * 7);
    } else {
      dt.setMonth(dt.getMonth() + direction);
    }
    onNavigateDate(toIso(dt));
  }

  // Build 7 days of the selected week (Monday..Sunday)
  const weekDays = useMemo(() => {
    const dt = parseIso(referenceDate);
    const jsDay = dt.getDay(); // 0=Sun..6=Sat
    const diffToMon = jsDay === 0 ? -6 : 1 - jsDay;
    const monday = new Date(dt);
    monday.setDate(dt.getDate() + diffToMon);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = toIso(d);
      const dueGoals = allGoals.filter((g) => g.dueDate === iso);
      const activeSpanGoals = allGoals.filter(
        (g) => g.startDate <= iso && g.dueDate >= iso && g.dueDate !== iso
      );
      return {
        iso,
        dayNum: d.getDate(),
        weekday: WEEKDAYS[i],
        dueGoals,
        activeSpanGoals,
      };
    });
  }, [referenceDate, allGoals]);

  // Build monthly calendar cells (Monday-start grid)
  const monthGrid = useMemo(() => {
    const ref = parseIso(referenceDate);
    const year = ref.getFullYear();
    const month = ref.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);

    const startOffset = firstOfMonth.getDay() === 0 ? 6 : firstOfMonth.getDay() - 1;
    const cells: { iso: string; dayNum: number; inMonth: boolean; dueGoals: Goal[] }[] = [];

    for (let i = -startOffset; i < lastOfMonth.getDate() + ((7 - ((startOffset + lastOfMonth.getDate()) % 7)) % 7); i++) {
      const d = new Date(year, month, i + 1);
      const iso = toIso(d);
      cells.push({
        iso,
        dayNum: d.getDate(),
        inMonth: d.getMonth() === month,
        dueGoals: allGoals.filter((g) => g.dueDate === iso),
      });
    }
    return cells;
  }, [referenceDate, allGoals]);

  const selectedDayGoals = useMemo(
    () => allGoals.filter((g) => g.dueDate === selectedDay || (g.startDate <= selectedDay && g.dueDate >= selectedDay)),
    [allGoals, selectedDay]
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-3xl border border-[#141414]/10 p-4 sm:p-5 card-soft-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex bg-[#F4F3EE] p-1 rounded-full">
            <button
              type="button"
              onClick={() => onChangePeriod('week')}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                activePeriod === 'week' ? 'bg-[#141414] text-white' : 'text-[#52525B]'
              }`}
            >
              Semanal
            </button>
            <button
              type="button"
              onClick={() => onChangePeriod('month')}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                activePeriod === 'month' ? 'bg-[#141414] text-white' : 'text-[#52525B]'
              }`}
            >
              Mensal
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepPeriod(-1)}
              className="w-8 h-8 rounded-full border border-[#141414]/15 hover:bg-[#FAF9F5] flex items-center justify-center cursor-pointer"
              title="Período anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateDate(today);
                setSelectedDay(today);
              }}
              className="px-3 py-1.5 rounded-full border border-[#141414]/15 hover:bg-[#FEF8D2] text-xs font-bold cursor-pointer"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => stepPeriod(1)}
              className="w-8 h-8 rounded-full border border-[#141414]/15 hover:bg-[#FAF9F5] flex items-center justify-center cursor-pointer"
              title="Próximo período"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#141414]" />
            <span className="text-sm font-extrabold text-[#141414]">
              {summary?.periodLabel || referenceDate}
            </span>
          </div>
          <span className="text-xs font-extrabold bg-[#FCE24C] px-3 py-1 rounded-full">
            {summary?.periodGoals.length ?? 0} metas no período
          </span>
        </div>
      </div>

      {/* WEEKLY VIEW */}
      {activePeriod === 'week' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const isToday = day.iso === today;
            return (
              <div
                key={day.iso}
                className={`rounded-2xl border p-3.5 flex flex-col min-h-[220px] transition-all ${
                  isToday
                    ? 'bg-[#FEF8D2]/70 border-[#141414] ring-2 ring-[#FCE24C]'
                    : 'bg-white border-[#141414]/10'
                }`}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#141414]/8">
                  <span className="text-xs font-bold uppercase text-[#52525B]">{day.weekday}</span>
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center ${
                      isToday ? 'bg-[#141414] text-[#FCE24C]' : 'bg-[#F4F3EE] text-[#141414]'
                    }`}
                  >
                    {day.dayNum}
                  </span>
                </div>

                <div className="space-y-2 flex-1">
                  {day.dueGoals.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onEditGoal(g)}
                      className="w-full text-left bg-white rounded-xl p-2.5 border border-[#141414]/15 hover:border-[#141414] shadow-xs transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs">{g.icon}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${PRIORITY_META[g.priority].dotClass}`}
                          title={`Prioridade ${PRIORITY_META[g.priority].label}`}
                        />
                      </div>
                      <p className="text-[11px] font-extrabold text-[#141414] line-clamp-2 leading-snug">
                        {g.title}
                      </p>
                      <div className="mt-2">
                        <div className="h-1.5 w-full bg-[#F0EFEA] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              g.progress >= 100 ? 'bg-emerald-500' : 'bg-[#141414]'
                            }`}
                            style={{ width: `${g.progress}%` }}
                          />
                        </div>
                        <p className="text-[10px] font-bold text-[#71717A] mt-1 flex items-center justify-between gap-1.5">
                          <span className="shrink-0">Prazo</span>
                          <span className="shrink-0">{g.progress}%</span>
                        </p>
                      </div>
                    </button>
                  ))}

                  {day.dueGoals.length === 0 && day.activeSpanGoals.length > 0 && (
                    <div className="space-y-1.5">
                      {day.activeSpanGoals.slice(0, 2).map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => onEditGoal(g)}
                          className="w-full text-left bg-[#FAF9F5] hover:bg-[#FEF8D2] rounded-lg px-2 py-1.5 text-[10px] font-semibold text-[#52525B] truncate cursor-pointer border border-dashed border-[#141414]/10"
                        >
                          {g.icon} {g.title}
                        </button>
                      ))}
                    </div>
                  )}

                  {day.dueGoals.length === 0 && day.activeSpanGoals.length === 0 && (
                    <p className="text-[11px] text-[#A1A1AA] text-center mt-8">Dia livre ✨</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* MONTHLY VIEW */
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#141414]/10 p-4 sm:p-5 card-soft-shadow">
            <div className="grid grid-cols-7 gap-1.5 mb-2">
              {WEEKDAYS.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[11px] font-extrabold uppercase text-[#71717A] py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {monthGrid.map((cell) => {
                const isToday = cell.iso === today;
                const isSelected = cell.iso === selectedDay;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDay(cell.iso)}
                    className={`h-[88px] sm:h-[96px] p-1.5 sm:p-2 rounded-2xl border text-left flex flex-col overflow-hidden transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FEF8D2] border-[#141414] ring-1 ring-[#141414]'
                        : isToday
                        ? 'bg-[#FCE24C]/35 border-[#141414]/40'
                        : cell.inMonth
                        ? 'bg-[#FAF9F5]/70 border-[#141414]/8 hover:border-[#141414]/30'
                        : 'bg-transparent border-transparent opacity-40'
                    }`}
                  >
                    <span
                      className={`text-xs font-extrabold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday ? 'bg-[#141414] text-[#FCE24C]' : 'text-[#141414]'
                      }`}
                    >
                      {cell.dayNum}
                    </span>

                    <div className="mt-1 space-y-1 w-full">
                      {cell.dueGoals.slice(0, 2).map((g) => (
                        <div
                          key={g.id}
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white border border-[#141414]/10 truncate flex items-center gap-1"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${PRIORITY_META[g.priority].dotClass}`}
                          />
                          <span className="truncate">{g.title}</span>
                        </div>
                      ))}
                      {cell.dueGoals.length > 2 && (
                        <span className="text-[10px] font-extrabold text-[#52525B] px-1">
                          +{cell.dueGoals.length - 2} mais
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side Detail Panel for Selected Day */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#141414]/10 p-5 card-soft-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#71717A]">
                    Detalhes do dia
                  </p>
                  <h3 className="text-lg font-extrabold text-[#141414]">
                    {formatBrDate(selectedDay)}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCreateGoal}
                  className="inline-flex items-center gap-1 bg-[#141414] text-white text-xs font-bold px-3 py-1.5 rounded-full hover:bg-[#27272A] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Meta</span>
                </button>
              </div>

              {selectedDayGoals.length === 0 ? (
                <div className="bg-[#FFFDF5] border border-dashed border-[#141414]/15 rounded-2xl p-6 text-center">
                  <p className="text-2xl mb-2">🍌</p>
                  <p className="text-xs font-bold text-[#141414]">Nenhuma meta ativa neste dia</p>
                  <p className="text-[11px] text-[#71717A] mt-1">
                    Clique em qualquer data destacada ou crie uma nova meta.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDayGoals.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onEditGoal(g)}
                      className="w-full text-left bg-[#FAF9F5] hover:bg-[#FEF8D2]/60 rounded-2xl p-3.5 border border-[#141414]/8 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#141414] truncate">
                          {g.icon} {g.title}
                        </span>
                        <span className="text-xs font-extrabold text-[#141414]">{g.progress}%</span>
                      </div>
                      <p className="text-[11px] text-[#71717A] mt-1">
                        {g.dueDate === selectedDay
                          ? '⏰ Prazo final neste dia'
                          : `Em andamento até ${formatBrDate(g.dueDate)}`}
                      </p>
                      <div className="h-1.5 w-full bg-[#E4E4E7] rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-[#141414] rounded-full"
                          style={{ width: `${g.progress}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Period Progress Summary Box */}
            {summary && (
              <div className="mt-6 bg-[#FCE24C] rounded-2xl p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#141414]/75">
                  Progresso no mês
                </p>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-extrabold text-[#141414]">
                    {summary.periodProgress}%
                  </span>
                  <span className="text-xs font-bold text-[#141414]/80">
                    {summary.completedGoals}/{summary.totalGoals} concluídas
                  </span>
                </div>
                <div className="h-2 w-full bg-[#141414]/15 rounded-full overflow-hidden mt-2.5">
                  <div
                    className="h-full bg-[#141414] rounded-full"
                    style={{ width: `${summary.periodProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
