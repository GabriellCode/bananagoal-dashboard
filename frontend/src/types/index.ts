export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
export type GoalStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
export type PeriodType = 'week' | 'month' | 'year';

export interface UserSummary {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: UserSummary;
}

export interface ChecklistItem {
  id: number;
  title: string;
  completed: boolean;
  position: number;
}

export interface ChecklistItemInput {
  id?: number;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
  priority: Priority;
  status: GoalStatus;
  startDate: string;
  dueDate: string;
  manualProgress: number;
  progress: number;
  daysUntilDue: number;
  overdue: boolean;
  dueSoon: boolean;
  totalChecklists: number;
  completedChecklists: number;
  checklists: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface GoalPayload {
  title: string;
  description: string;
  category: string;
  icon: string;
  priority: Priority;
  status?: GoalStatus;
  startDate: string;
  dueDate: string;
  manualProgress: number;
  checklists: ChecklistItemInput[];
}

export interface DailyBucket {
  date: string;
  label: string;
  dueCount: number;
  completedDueCount: number;
  goalIds: number[];
}

export interface DashboardSummary {
  overallProgress: number;
  periodProgress: number;
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  overdueGoals: number;
  dueSoonGoals: number;
  highPriorityCount: number;
  mediumPriorityCount: number;
  lowPriorityCount: number;
  totalChecklistItems: number;
  completedChecklistItems: number;
  period: PeriodType;
  periodStart: string;
  periodEnd: string;
  periodLabel: string;
  periodGoals: Goal[];
  dailyBuckets: DailyBucket[];
}
