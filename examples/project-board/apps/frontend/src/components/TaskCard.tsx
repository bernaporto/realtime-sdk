import { useTask, useMember, useTaskActions } from "../context/ProjectContext";
import { PRIORITY_COLORS } from "../types";

interface TaskCardProps {
  taskId: string;
}

export function TaskCard({ taskId }: TaskCardProps) {
  const task = useTask(taskId);
  const assignee = useMember(task?.assigneeId ?? null);
  const { deleteTask } = useTaskActions();

  if (!task) return null;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("taskId", task.id);
    e.currentTarget.classList.add("dragging");
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.currentTarget.classList.remove("dragging");
  };

  return (
    <div
      className="task-card"
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="task-header">
        <span
          className="priority-badge"
          style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}
        >
          {task.priority}
        </span>
        <button
          className="delete-btn"
          onClick={() => deleteTask(task.id)}
          title="Delete task"
        >
          ×
        </button>
      </div>
      <h4 className="task-title">{task.title}</h4>
      {task.description && (
        <p className="task-description">{task.description}</p>
      )}
      <div className="task-footer">
        {assignee ? (
          <span className="assignee" title={assignee.name}>
            {assignee.avatar} {assignee.name}
          </span>
        ) : (
          <span className="unassigned">Unassigned</span>
        )}
      </div>
    </div>
  );
}
