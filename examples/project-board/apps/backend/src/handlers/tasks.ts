import type { ChannelHandlers } from "@realtime-sdk/server";
import { db } from "../db";

interface TaskPayload {
  action: "add" | "update" | "delete" | "move";
  taskId?: string;
  title?: string;
  description?: string;
  status?: "todo" | "in-progress" | "review" | "done";
  priority?: "low" | "medium" | "high";
  assigneeId?: string | null;
}

export const taskHandlers: ChannelHandlers = {
  init: async (_message, context) => {
    const { projectId } = context.params;
    const tasks = db.getTasks(projectId);
    context.reply({ tasks });
  },

  update: async (message, context) => {
    const { projectId } = context.params;
    const payload = message.payload as TaskPayload;

    switch (payload.action) {
      case "add": {
        if (payload.title) {
          const task = db.addTask(projectId, {
            title: payload.title,
            description: payload.description ?? "",
            status: payload.status ?? "todo",
            priority: payload.priority ?? "medium",
            assigneeId: payload.assigneeId ?? null,
          });
          // Broadcast with path/value format for automatic state sync
          context.broadcast({ path: `tasks.${task.id}`, value: task });
        }
        break;
      }

      case "update": {
        if (payload.taskId) {
          const task = db.updateTask(projectId, payload.taskId, {
            title: payload.title,
            description: payload.description,
            status: payload.status,
            priority: payload.priority,
            assigneeId: payload.assigneeId,
          });
          if (task) {
            // Broadcast with path/value format for automatic state sync
            context.broadcast({ path: `tasks.${task.id}`, value: task });
          }
        }
        break;
      }

      case "move": {
        // Move is just a status update
        if (payload.taskId && payload.status) {
          const task = db.updateTask(projectId, payload.taskId, {
            status: payload.status,
          });
          if (task) {
            // Broadcast with path/value format for automatic state sync
            context.broadcast({ path: `tasks.${task.id}`, value: task });
          }
        }
        break;
      }

      case "delete": {
        if (payload.taskId) {
          const deleted = db.deleteTask(projectId, payload.taskId);
          if (deleted) {
            // Broadcast with path/value format - null value removes the key
            context.broadcast({ path: `tasks.${payload.taskId}`, value: null });
          }
        }
        break;
      }
    }
  },
};
