import type { ChannelHandlers } from "@realtime-sdk/server";
import { db } from "../db";

interface CommentPayload {
  action: "add" | "delete";
  taskId: string;
  commentId?: string;
  content?: string;
  authorId?: string;
}

export const commentHandlers: ChannelHandlers = {
  init: async (_message, context) => {
    const { projectId } = context.params;
    // Get all tasks to collect comments
    const tasks = db.getTasks(projectId);
    const commentsByTask: Record<string, unknown[]> = {};

    for (const taskId of Object.keys(tasks)) {
      commentsByTask[taskId] = db.getComments(taskId);
    }

    context.reply({ commentsByTask });
  },

  update: async (message, context) => {
    const payload = message.payload as CommentPayload;

    switch (payload.action) {
      case "add": {
        if (payload.taskId && payload.content && payload.authorId) {
          const comment = db.addComment(
            payload.taskId,
            payload.authorId,
            payload.content
          );
          context.broadcast({ action: "added", comment });
        }
        break;
      }

      case "delete": {
        if (payload.taskId && payload.commentId) {
          const deleted = db.deleteComment(payload.taskId, payload.commentId);
          if (deleted) {
            context.broadcast({
              action: "deleted",
              taskId: payload.taskId,
              commentId: payload.commentId,
            });
          }
        }
        break;
      }
    }
  },
};
