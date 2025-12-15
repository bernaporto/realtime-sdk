import { useMemo } from "react";
import type { Task } from "../types";
import { STATUS_LABELS } from "../types";
import { useTasksByStatus, useTaskActions } from "../context/ProjectContext";
import { TaskCard } from "./TaskCard";

interface ColumnProps {
  status: Task["status"];
}

export function Column({ status }: ColumnProps) {
  const tasks = useTasksByStatus(status);
  const { moveTask } = useTaskActions();

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => b.updatedAt - a.updatedAt),
    [tasks]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add("drag-over");
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove("drag-over");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-over");
    
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId) {
      moveTask(taskId, status);
    }
  };

  return (
    <div 
      className="column"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="column-header">
        <h3>{STATUS_LABELS[status]}</h3>
        <span className="task-count">{tasks.length}</span>
      </div>
      <div className="column-content">
        {sortedTasks.map((task) => (
          <TaskCard key={task.id} taskId={task.id} />
        ))}
        {tasks.length === 0 && (
          <div className="empty-column">No tasks</div>
        )}
      </div>
    </div>
  );
}
