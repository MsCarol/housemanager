export type TaskStatus = "todo" | "in_progress" | "done";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  dueDate: string; // ISO date (YYYY-MM-DD) or ""
  contractorId: string | null;
  estimatedCost: number;
  notes: string;
}

export interface Phase {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
  phaseId: string | null;
  vendor: string;
}

export interface Contractor {
  id: string;
  name: string;
  trade: string;
  phone: string;
  email: string;
  notes: string;
}

export interface Project {
  name: string;
  address: string;
  startDate: string;
  targetCompletion: string;
  totalBudget: number;
  phases: Phase[];
  expenses: Expense[];
  contractors: Contractor[];
}

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "Not started",
  in_progress: "In progress",
  done: "Done",
};

export const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};
