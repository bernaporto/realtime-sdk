// Shared types for the project board

export interface Member {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "owner" | "admin" | "member";
  joinedAt: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "review" | "done";
  priority: "low" | "medium" | "high";
  assigneeId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  createdAt: number;
}

export type TaskStatus = Task["status"];
export type TaskPriority = Task["priority"];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  "todo": "To Do",
  "in-progress": "In Progress",
  "review": "Review",
  "done": "Done",
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: "#4caf50",
  medium: "#ff9800",
  high: "#f44336",
};
