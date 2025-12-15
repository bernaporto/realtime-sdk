import type { ChannelHandlers } from "@realtime-sdk/server";
import { db } from "../db";

export const memberHandlers: ChannelHandlers = {
  init: async (_message, context) => {
    const { projectId } = context.params;
    const members = db.getMembers(projectId);
    context.reply({ members });
  },

  // Members are read-only in this demo
  // In a real app, you'd have invite/remove/update-role actions
};
