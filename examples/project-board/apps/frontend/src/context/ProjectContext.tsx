import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useChannel, useChannelState, type ClientChannel } from "@realtime-sdk/client";
import type { Task, Member, Comment } from "../types";

// ============================================================================
// Types for channel states
// ============================================================================

interface TasksState {
  tasks: Record<string, Task>;
}

interface CommentsState {
  commentsByTask: Record<string, Comment[]>;
}

interface MembersState {
  members: Record<string, Member>;
}

// ============================================================================
// Project Context - provides access to all entity channels
// ============================================================================

interface ProjectContextValue {
  projectId: string;
  tasksChannel: ClientChannel<TasksState>;
  commentsChannel: ClientChannel<CommentsState>;
  membersChannel: ClientChannel<MembersState>;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

interface ProjectProviderProps {
  projectId: string;
  children: ReactNode;
}

/**
 * Provides multiple channels for different entity types within a project.
 * This demonstrates the multi-channel pattern for handling multiple entities.
 */
export function ProjectProvider({ projectId, children }: ProjectProviderProps) {
  // Create separate channels for each entity type
  const tasksChannel = useChannel<TasksState>(`project/${projectId}/tasks`);
  const commentsChannel = useChannel<CommentsState>(`project/${projectId}/comments`);
  const membersChannel = useChannel<MembersState>(`project/${projectId}/members`);

  const value = useMemo(
    () => ({
      projectId,
      tasksChannel,
      commentsChannel,
      membersChannel,
    }),
    [projectId, tasksChannel, commentsChannel, membersChannel]
  );

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}

/**
 * Access the project context.
 */
export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProject must be used within a ProjectProvider");
  }
  return context;
}

// ============================================================================
// Entity-specific hooks
// ============================================================================

/**
 * Access all tasks in the project.
 */
export function useTasks(): Record<string, Task> {
  const { tasksChannel } = useProject();
  const state = useChannelState<TasksState, TasksState>(tasksChannel);
  return state?.tasks ?? {};
}

/**
 * Access a specific task by ID.
 */
export function useTask(taskId: string): Task | undefined {
  const { tasksChannel } = useProject();
  const task = useChannelState<TasksState, Task>(tasksChannel, `tasks.${taskId}`);
  return task;
}

/**
 * Get tasks filtered by status.
 */
export function useTasksByStatus(status: Task["status"]): Task[] {
  const tasks = useTasks();
  return useMemo(
    () => Object.values(tasks).filter((t) => t.status === status),
    [tasks, status]
  );
}

/**
 * Access all members in the project.
 */
export function useMembers(): Record<string, Member> {
  const { membersChannel } = useProject();
  const state = useChannelState<MembersState, MembersState>(membersChannel);
  return state?.members ?? {};
}

/**
 * Access a specific member by ID.
 */
export function useMember(memberId: string | null): Member | undefined {
  const { membersChannel } = useProject();
  const member = useChannelState<MembersState, Member>(
    membersChannel,
    memberId ? `members.${memberId}` : undefined
  );
  return member;
}

/**
 * Access comments for a specific task.
 */
export function useComments(taskId: string): Comment[] {
  const { commentsChannel } = useProject();
  const [comments, setComments] = useState<Comment[]>([]);
  const state = useChannelState<CommentsState, CommentsState>(commentsChannel);

  useEffect(() => {
    if (state?.commentsByTask?.[taskId]) {
      setComments(state.commentsByTask[taskId]);
    }
  }, [state, taskId]);

  return comments;
}

// ============================================================================
// Action hooks
// ============================================================================

/**
 * Get task actions (add, update, delete, move).
 */
export function useTaskActions() {
  const { tasksChannel } = useProject();

  return useMemo(
    () => ({
      addTask: (task: { title: string; description?: string; priority?: Task["priority"]; assigneeId?: string }) => {
        tasksChannel.publish({
          action: "add",
          ...task,
        });
      },

      updateTask: (taskId: string, updates: Partial<Task>) => {
        tasksChannel.publish({
          action: "update",
          taskId,
          ...updates,
        });
      },

      moveTask: (taskId: string, status: Task["status"]) => {
        tasksChannel.publish({
          action: "move",
          taskId,
          status,
        });
      },

      deleteTask: (taskId: string) => {
        tasksChannel.publish({
          action: "delete",
          taskId,
        });
      },
    }),
    [tasksChannel]
  );
}

/**
 * Get comment actions.
 */
export function useCommentActions() {
  const { commentsChannel } = useProject();

  return useMemo(
    () => ({
      addComment: (taskId: string, authorId: string, content: string) => {
        commentsChannel.publish({
          action: "add",
          taskId,
          authorId,
          content,
        });
      },

      deleteComment: (taskId: string, commentId: string) => {
        commentsChannel.publish({
          action: "delete",
          taskId,
          commentId,
        });
      },
    }),
    [commentsChannel]
  );
}
