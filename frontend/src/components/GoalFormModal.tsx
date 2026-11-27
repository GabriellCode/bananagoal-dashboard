import React, { useEffect, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type { ChecklistItemInput, Goal, GoalPayload, GoalStatus, Priority } from '../types';

interface GoalFormModalProps {
  open: boolean;
  goal?: Goal | null;
  onClose: () => void;
  onSave: (payload: GoalPayload, existingId?: number) => Promise<void>;
}

const ICONS = ['🎯', '📚', '🏃', '💰', '🚀', '📖', '💧', '🧘', '💼', '✈️', '🎨', '🍌'];
const CATEGORIES = ['Estudos', 'Saúde', 'Finanças', 'Carreira', 'Leitura', 'Pessoal', 'Projetos'];

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function addDaysIso(days: number) {
  const now = new Date();
  now.setDate(now.getDate() + days);
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function GoalFormModal({ open, goal, onClose, onSave }: GoalFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Pessoal');
  const [icon, setIcon] = useState('🎯');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [status, setStatus] = useState<GoalStatus>('ACTIVE');
  const [startDate, setStartDate] = useState(todayIso());
  const [dueDate, setDueDate] = useState(addDaysIso(7));
  const [manualProgress, setManualProgress] = useState(0);
  const [checklists, setChecklists] = useState<ChecklistItemInput[]>([]);
  const [newItemText, setNewItemText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setNewItemText('');
    if (goal) {
      setTitle(goal.title);
      setDescription(goal.description || '');
      setCategory(goal.category || 'Pessoal');
      setIcon(goal.icon || '🎯');
      setPriority(goal.priority);
      setStatus(goal.status);
      setStartDate(goal.startDate);
      setDueDate(goal.dueDate);
      setManualProgress(goal.manualProgress);
      setChecklists(
        goal.checklists.map((c) => ({
          id: c.id,
          title: c.title,
          completed: c.completed,
        }))
      );
    } else {
      setTitle('');
      setDescription('');
      setCategory('Pessoal');
      setIcon('🎯');
      setPriority('MEDIUM');
      setStatus('ACTIVE');
      setStartDate(todayIso());
      setDueDate(addDaysIso(7));
      setManualProgress(0);
      setChecklists([]);
    }
  }, [open, goal]);

  if (!open) return null;

  function addChecklistDraft() {
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    setChecklists((prev) => [...prev, { title: trimmed, completed: false }]);
    setNewItemText('');
  }

  function toggleDraftItem(idx: number) {
    setChecklists((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, completed: !item.completed } : item))
    );
  }

  function removeDraftItem(idx: number) {
    setChecklists((prev) => prev.filter((_, i) => i !== idx));
  }

  const computedPreview =
    checklists.length > 0
      ? Math.round((checklists.filter((c) => c.completed).length / checklists.length) * 100)
      : manualProgress;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (dueDate < startDate) {
      setError('O prazo final não pode ser anterior à data de início.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          category,
          icon,
          priority,
          status,
          startDate,
          dueDate,
          manualProgress,
          checklists,
        },
        goal?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar meta.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#141414]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-[28px] border-[3px] border-[#141414] tablet-shadow overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-[#FCE24C] px-6 py-4 flex items-center justify-between border-b-2 border-[#141414]">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#141414]/70">
              {goal ? 'Editar meta pessoal' : 'Nova meta pessoal'}
            </p>
            <h2 className="text-lg font-extrabold text-[#141414]">
              {goal ? 'Ajuste seu plano ✨' : 'Qual é sua próxima conquista? 🍌'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#141414] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          {/* Icon + Title */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">Ícone</label>
              <div className="flex flex-wrap gap-1.5">
                {ICONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setIcon(em)}
                    className={`w-9 h-9 rounded-xl text-base flex items-center justify-center transition-all cursor-pointer border ${
                      icon === em
                        ? 'bg-[#FCE24C] border-[#141414] scale-105'
                        : 'bg-[#FAF9F5] border-transparent hover:border-[#141414]/20'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">
                Título da meta *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Estudar para as provas, Correr 5km..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm font-semibold focus:outline-none focus:border-[#141414] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">Descrição</label>
              <textarea
                rows={2}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalhe o motivo ou como você quer alcançar esta meta..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm focus:outline-none focus:border-[#141414] focus:bg-white resize-none"
              />
            </div>
          </div>

          {/* Category + Priority */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm font-semibold focus:outline-none focus:border-[#141414]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">Prioridade</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { val: 'HIGH', label: 'Alta', active: 'bg-red-100 border-red-500 text-red-800' },
                    {
                      val: 'MEDIUM',
                      label: 'Média',
                      active: 'bg-[#FCE24C] border-[#141414] text-[#141414]',
                    },
                    {
                      val: 'LOW',
                      label: 'Baixa',
                      active: 'bg-emerald-100 border-emerald-600 text-emerald-800',
                    },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setPriority(p.val)}
                    className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                      priority === p.val
                        ? p.active
                        : 'bg-[#FAF9F5] border-[#141414]/10 text-[#52525B]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">Início *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm font-semibold focus:outline-none focus:border-[#141414]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#141414] mb-1.5">Prazo final *</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#141414]/15 text-sm font-semibold focus:outline-none focus:border-[#141414]"
              />
            </div>
          </div>

          {/* Checklist Builder */}
          <div className="bg-[#FFFDF5] border border-[#141414]/10 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold text-[#141414]">Checklist de passos</p>
                <p className="text-[11px] text-[#71717A]">
                  {checklists.length > 0
                    ? `Progresso calculado automaticamente (${computedPreview}%)`
                    : 'Adicione passos ou defina o progresso manual abaixo'}
                </p>
              </div>
              <span className="text-xs font-extrabold bg-[#FCE24C] px-2.5 py-1 rounded-full">
                {computedPreview}%
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addChecklistDraft();
                  }
                }}
                placeholder="Adicionar um pequeno passo..."
                className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#141414]/15 text-xs font-medium focus:outline-none focus:border-[#141414]"
              />
              <button
                type="button"
                onClick={addChecklistDraft}
                className="inline-flex items-center gap-1 bg-[#141414] text-white text-xs font-bold px-3.5 py-2 rounded-xl hover:bg-[#27272A] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {checklists.length > 0 ? (
              <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {checklists.map((item, idx) => (
                  <li
                    key={`${item.id ?? 'new'}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#141414]/8"
                  >
                    <button
                      type="button"
                      onClick={() => toggleDraftItem(idx)}
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          item.completed
                            ? 'bg-[#141414] border-[#141414] text-[#FCE24C]'
                            : 'border-[#141414]/30 bg-white'
                        }`}
                      >
                        {item.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span
                        className={`text-xs font-medium truncate ${
                          item.completed ? 'line-through text-[#71717A]' : 'text-[#141414]'
                        }`}
                      >
                        {item.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDraftItem(idx)}
                      className="text-[#71717A] hover:text-red-600 p-1 cursor-pointer"
                      title="Remover item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="pt-1">
                <div className="flex items-center justify-between text-xs font-bold text-[#141414] mb-1">
                  <span>Progresso manual</span>
                  <span>{manualProgress}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={manualProgress}
                  onChange={(e) => setManualProgress(Number(e.target.value))}
                  className="w-full accent-[#141414] cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-bold text-[#52525B] hover:bg-[#F4F3EE] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-[#141414] text-white text-xs font-extrabold hover:bg-[#27272A] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Salvando...' : goal ? 'Salvar alterações' : 'Criar meta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
