import type {
  AuthResponse,
  DashboardSummary,
  Goal,
  GoalPayload,
  GoalStatus,
  PeriodType,
  Priority,
  UserSummary,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'bananagoal_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login')) {
      setStoredToken(null);
    }
    throw new Error(data.error || `Erro na requisição (${res.status})`);
  }

  return data as T;
}

export const api = {
  // Auth
  register(payload: { name: string; email: string; password: string }) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me() {
    return request<UserSummary>('/auth/me');
  },

  // Goals
  listGoals(params?: {
    priority?: Priority | '';
    status?: GoalStatus | '';
    search?: string;
    sortBy?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.priority) query.set('priority', params.priority);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    if (params?.sortBy) query.set('sortBy', params.sortBy);
    const qs = query.toString();
    return request<Goal[]>(`/goals${qs ? `?${qs}` : ''}`);
  },

  getSummary(period: PeriodType, date?: string) {
    const query = new URLSearchParams({ period });
    if (date) query.set('date', date);
    return request<DashboardSummary>(`/goals/summary?${query.toString()}`);
  },

  createGoal(payload: GoalPayload) {
    return request<Goal>('/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateGoal(id: number, payload: GoalPayload) {
    return request<Goal>(`/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteGoal(id: number) {
    return request<void>(`/goals/${id}`, {
      method: 'DELETE',
    });
  },

  addChecklistItem(goalId: number, title: string) {
    return request<Goal>(`/goals/${goalId}/checklists`, {
      method: 'POST',
      body: JSON.stringify({ title, completed: false }),
    });
  },

  patchChecklistItem(goalId: number, itemId: number, patch: { title?: string; completed?: boolean }) {
    return request<Goal>(`/goals/${goalId}/checklists/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  deleteChecklistItem(goalId: number, itemId: number) {
    return request<Goal>(`/goals/${goalId}/checklists/${itemId}`, {
      method: 'DELETE',
    });
  },
};
