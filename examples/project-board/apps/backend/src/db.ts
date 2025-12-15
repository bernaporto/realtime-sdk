// In-memory database for the project board example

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

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
}

// Simulated database
class Database {
  private projects = new Map<string, Project>();
  private tasks = new Map<string, Map<string, Task>>(); // projectId -> taskId -> Task
  private comments = new Map<string, Comment[]>(); // taskId -> Comments
  private members = new Map<string, Map<string, Member>>(); // projectId -> memberId -> Member

  constructor() {
    // Seed with demo data
    this.seedData();
  }

  private seedData() {
    const projectId = "demo-project";

    // Create demo project
    this.projects.set(projectId, {
      id: projectId,
      name: "Demo Project",
      description: "A demo project board",
      createdAt: Date.now(),
    });

    // Create demo members
    const members = new Map<string, Member>();
    members.set("user-1", {
      id: "user-1",
      name: "Alice Johnson",
      email: "alice@example.com",
      avatar: "👩‍💻",
      role: "owner",
      joinedAt: Date.now(),
    });
    members.set("user-2", {
      id: "user-2",
      name: "Bob Smith",
      email: "bob@example.com",
      avatar: "👨‍💼",
      role: "admin",
      joinedAt: Date.now(),
    });
    members.set("user-3", {
      id: "user-3",
      name: "Carol White",
      email: "carol@example.com",
      avatar: "👩‍🎨",
      role: "member",
      joinedAt: Date.now(),
    });
    this.members.set(projectId, members);

    // Create demo tasks
    const tasks = new Map<string, Task>();
    tasks.set("task-1", {
      id: "task-1",
      title: "Setup project structure",
      description: "Initialize the monorepo with all necessary packages",
      status: "done",
      priority: "high",
      assigneeId: "user-1",
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 43200000,
    });
    tasks.set("task-2", {
      id: "task-2",
      title: "Implement real-time sync",
      description: "Add WebSocket-based synchronization",
      status: "in-progress",
      priority: "high",
      assigneeId: "user-2",
      createdAt: Date.now() - 43200000,
      updatedAt: Date.now(),
    });
    tasks.set("task-3", {
      id: "task-3",
      title: "Write documentation",
      description: "Document the API and usage examples",
      status: "todo",
      priority: "medium",
      assigneeId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    this.tasks.set(projectId, tasks);

    // Create demo comments
    this.comments.set("task-1", [
      {
        id: "comment-1",
        taskId: "task-1",
        authorId: "user-2",
        content: "Great work on this! 🎉",
        createdAt: Date.now() - 21600000,
      },
    ]);
    this.comments.set("task-2", [
      {
        id: "comment-2",
        taskId: "task-2",
        authorId: "user-1",
        content: "Let me know if you need any help with this.",
        createdAt: Date.now() - 3600000,
      },
      {
        id: "comment-3",
        taskId: "task-2",
        authorId: "user-2",
        content: "Thanks! I might need some guidance on the state management.",
        createdAt: Date.now() - 1800000,
      },
    ]);
  }

  // Project methods
  getProject(projectId: string): Project | undefined {
    return this.projects.get(projectId);
  }

  // Task methods
  getTasks(projectId: string): Record<string, Task> {
    const tasks = this.tasks.get(projectId);
    if (!tasks) return {};
    return Object.fromEntries(tasks);
  }

  getTask(projectId: string, taskId: string): Task | undefined {
    return this.tasks.get(projectId)?.get(taskId);
  }

  addTask(projectId: string, task: Omit<Task, "id" | "createdAt" | "updatedAt">): Task {
    const tasks = this.tasks.get(projectId) ?? new Map();
    if (!this.tasks.has(projectId)) {
      this.tasks.set(projectId, tasks);
    }

    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    tasks.set(newTask.id, newTask);
    return newTask;
  }

  updateTask(projectId: string, taskId: string, updates: Partial<Task>): Task | null {
    const task = this.tasks.get(projectId)?.get(taskId);
    if (!task) return null;

    const updated = { ...task, ...updates, updatedAt: Date.now() };
    this.tasks.get(projectId)!.set(taskId, updated);
    return updated;
  }

  deleteTask(projectId: string, taskId: string): boolean {
    return this.tasks.get(projectId)?.delete(taskId) ?? false;
  }

  // Comment methods
  getComments(taskId: string): Comment[] {
    return this.comments.get(taskId) ?? [];
  }

  addComment(taskId: string, authorId: string, content: string): Comment {
    const comments = this.comments.get(taskId) ?? [];
    if (!this.comments.has(taskId)) {
      this.comments.set(taskId, comments);
    }

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      taskId,
      authorId,
      content,
      createdAt: Date.now(),
    };
    comments.push(newComment);
    return newComment;
  }

  deleteComment(taskId: string, commentId: string): boolean {
    const comments = this.comments.get(taskId);
    if (!comments) return false;

    const index = comments.findIndex((c) => c.id === commentId);
    if (index === -1) return false;

    comments.splice(index, 1);
    return true;
  }

  // Member methods
  getMembers(projectId: string): Record<string, Member> {
    const members = this.members.get(projectId);
    if (!members) return {};
    return Object.fromEntries(members);
  }

  getMember(projectId: string, memberId: string): Member | undefined {
    return this.members.get(projectId)?.get(memberId);
  }
}

export const db = new Database();
