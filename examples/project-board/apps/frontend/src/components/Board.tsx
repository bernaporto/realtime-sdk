import type { Task } from "../types";
import { Column } from "./Column";
import { AddTaskForm } from "./AddTaskForm";

const COLUMNS: Task["status"][] = ["todo", "in-progress", "review", "done"];

export function Board() {
  return (
    <div className="board-container">
      <div className="board-toolbar">
        <AddTaskForm />
      </div>
      <div className="board">
        {COLUMNS.map((status) => (
          <Column key={status} status={status} />
        ))}
      </div>
    </div>
  );
}
