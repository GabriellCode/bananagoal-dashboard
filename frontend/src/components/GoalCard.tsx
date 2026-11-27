import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Goal, Priority } from '../types';

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (goalId: number) => Promise<void>;
  onToggleChecklist: (goalId: number, itemId: number, completed: boolean) => Promise<void>;
  onAddChecklist: (goalId: number, title: string) => Promise<void>;
  onDeleteChecklist: (goalId: number, itemId: number) => Promise<void>;
  defaultExpanded?: boolean;
}

export const PRIORITY_META: Record<
  Priority,
  { label: string; badgeClass: string; dotClass: string }
> = {
  HIGH: {
    label: 'Alta',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
  },
  MEDIUM: {
    label: 'Média',
    badgeClass: 'bg-[#FEF8D2] text-[#854D0E] border-[#FDE047]',
    dotClass: 'bg-[#EAB308]',
  },
  LOW: {
    label: 'Baixa',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
};

export function formatBrDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function deadlineLabel(goal: Goal) {
  if (goal.status === 'COMPLETED') return 'Concluída 🎉';
  if (goal.overdue) {
    const days = Math.abs(goal.daysUntilDue);
    return `Atrasada há ${days} ${days === 1 ? 'dia' : 'dias'}`;
  }
  if (goal.daysUntilDue === 0) return 'Vence hoje!';
  if (goal.daysUntilDue === 1) return 'Vence amanhã';
  return `Faltam ${goal.daysUntilDue} dias`;
}

export function GoalCard({
  goal,
  onEdit,
  onDelete,
  onToggleChecklist,
  onAddChecklist,
  onDeleteChecklist,
  defaultExpanded = false,
}: GoalCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [newTask, setNewTask] = useState('');
  const [busy, setBusy] = useState(false);

  const pMeta = PRIORITY_META[goal.priority];

  async function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      await onAddChecklist(goal.id, trimmed);
      setNewTask('');
      setExpanded(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-[#141414]/10 p-4 sm:p-5 card-soft-shadow hover:border-[#141414]/25 transition-all">
      {/* Top Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#FEF8D2] border border-[#141414]/8 flex items-center justify-center text-xl shrink-0">
            {goal.icon || '🎯'}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-[#141414] leading-snug">
                {goal.title}
              </h3>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${pMeta.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dotClass}`} />
                {pMeta.label}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F4F3EE] text-[#52525B]">
                {goal.category}
              </span>
            </div>

            {goal.description && (
              <p className="text-xs text-[#52525B] mt-1 line-clamp-2">{goal.description}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(goal)}
            className="p-2 rounded-xl text-[#52525B] hover:text-[#141414] hover:bg-[#FAF9F5] cursor-pointer"
            title="Editar meta"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(goal.id)}
            className="p-2 rounded-xl text-[#52525B] hover:text-red-600 hover:bg-red-50 cursor-pointer"
            title="Excluir meta"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-[#52525B]">
            {goal.totalChecklists > 0
              ? `${goal.completedChecklists} de ${goal.totalChecklists} passos concluídos`
              : 'Progresso da meta'}
          </span>
          <span className="font-extrabold text-[#141414]">{goal.progress}%</span>
        </div>
        <div className="h-2.5 w-full bg-[#F0EFEA] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              goal.progress >= 100
                ? 'bg-emerald-500'
                : goal.overdue
                ? 'bg-red-500'
                : 'bg-[#141414]'
            }`}
            style={{ width: `${goal.progress}%` }}
          />
        </div>
      </div>

      {/* Meta Footer: Deadline + Checklist Toggle */}
      <div className="mt-3.5 pt-3 border-t border-[#141414]/6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 text-[#52525B]">
            <Calendar className="w-3.5 h-3.5" />
            <span>Prazo: {formatBrDate(goal.dueDate)}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
              goal.status === 'COMPLETED'
                ? 'bg-emerald-50 text-emerald-700'
                : goal.overdue
                ? 'bg-red-50 text-red-700'
                : goal.dueSoon
                ? 'bg-[#FCE24C] text-[#141414]'
                : 'bg-[#F4F3EE] text-[#52525B]'
            }`}
          >
            {goal.overdue ? (
              <AlertCircle className="w-3 h-3" />
            ) : (
              <Clock className="w-3 h-3" />
            )}
            <span>{deadlineLabel(goal)}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#141414] hover:opacity-75 cursor-pointer"
        >
          <span>
            Checklist ({goal.completedChecklists}/{goal.totalChecklists})
          </span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expandable Inline Checklist */}
      {expanded && (
        <div className="mt-3.5 pt-3 border-t border-dashed border-[#141414]/10 space-y-2.5">
          {goal.checklists.length === 0 ? (
            <p className="text-xs text-[#71717A] italic">
              Nenhum passo cadastrado ainda. Adicione o primeiro abaixo!
            </p>
          ) : (
            <ul className="space-y-1.5">
              {goal.checklists.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 bg-[#FAF9F5] hover:bg-[#FEF8D2]/50 rounded-xl px-3 py-2 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleChecklist(goal.id, item.id, !item.completed)}
                    className="flex items-center gap-2.5 flex-1 text-left cursor-pointer min-w-0"
                  >
                    <span
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        item.completed
                          ? 'bg-[#141414] border-[#141414] text-[#FCE24C]'
                          : 'bg-white border-[#141414]/30'
                      }`}
                    >
                      {item.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span
                      className={`text-xs font-semibold truncate ${
                        item.completed ? 'line-through text-[#71717A]' : 'text-[#141414]'
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteChecklist(goal.id, item.id)}
                    className="text-[#71717A] hover:text-red-600 p-1 cursor-pointer"
                    title="Remover passo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleQuickAdd} className="flex gap-2 pt-1">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Novo passo na checklist..."
              className="flex-1 px-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-xs font-medium focus:outline-none focus:border-[#141414] focus:bg-white"
            />
            <button
              type="submit"
              disabled={busy || !newTask.trim()}
              className="inline-flex items-center gap-1 bg-[#141414] text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-[#27272A] disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
