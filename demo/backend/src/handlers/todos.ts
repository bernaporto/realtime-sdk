import type { ChannelHandlers } from "@realtime-sdk/server";
import { db } from "../db";

interface TodoPayload {
  action: "add" | "toggle" | "delete";
  text?: string;
  todoId?: string;
}

export const todoHandlers: ChannelHandlers = {
  init: async (_message, context) => {
    console.log("[HANDLER] init called for listId:", context.params.listId);
    const { listId } = context.params;
    const state = db.getTodos(listId);
    context.reply(state);
  },

  update: async (message, context) => {
    console.log("[HANDLER] update called with message:", JSON.stringify(message, null, 2));
    const { listId } = context.params;
    const payload = message.payload as TodoPayload;

    switch (payload.action) {
      case "add": {
        if (payload.text) {
          const todo = db.addTodo(listId, payload.text);
          console.log("[HANDLER] Broadcasting added todo:", todo);
          context.broadcast({ action: "added", todo });
        }
        break;
      }
      case "toggle": {
        if (payload.todoId) {
          const todo = db.toggleTodo(listId, payload.todoId);
          if (todo) {
            context.broadcast({ action: "toggled", todo });
          }
        }
        break;
      }
      case "delete": {
        if (payload.todoId) {
          const deleted = db.deleteTodo(listId, payload.todoId);
          if (deleted) {
            context.broadcast({ action: "deleted", todoId: payload.todoId });
          }
        }
        break;
      }
    }
  },
};
