import { useState, useEffect, useCallback } from "react";
import { useChannel, useChannelState } from "@realtime-sdk/client";
import { TodoItem } from "./TodoItem";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

interface TodoState {
  items: Todo[];
}

interface TodoListProps {
  listId: string;
}

interface BroadcastPayload {
  action: string;
  todo?: Todo;
  todoId?: string;
}

export function TodoList({ listId }: TodoListProps) {
  const [newTodoText, setNewTodoText] = useState("");
  const channel = useChannel<TodoState>(`todos/${listId}`);
  const state = useChannelState<TodoState, TodoState>(channel);
  const [todos, setTodos] = useState<Todo[]>([]);

  // Sync local state with channel state
  useEffect(() => {
    if (state?.items) {
      setTodos(state.items);
    }
  }, [state]);

  // Listen for broadcast events
  useEffect(() => {
    const unsubscribe = channel.subscribe((message) => {
      console.log("[TodoList] Received message:", message);
      const msg = message as { type: string; payload: BroadcastPayload };
      if (msg.type !== "event") {
        console.log("[TodoList] Ignoring non-event message type:", msg.type);
        return;
      }
      
      const payload = msg.payload;
      console.log("[TodoList] Processing event payload:", payload);
      
      switch (payload.action) {
        case "added":
          if (payload.todo) {
            setTodos((prev) => [...prev, payload.todo!]);
          }
          break;
        case "toggled":
          if (payload.todo) {
            setTodos((prev) =>
              prev.map((t) => (t.id === payload.todo!.id ? payload.todo! : t))
            );
          }
          break;
        case "deleted":
          if (payload.todoId) {
            setTodos((prev) => prev.filter((t) => t.id !== payload.todoId));
          }
          break;
      }
    });

    return unsubscribe;
  }, [channel]);

  const handleAddTodo = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (newTodoText.trim()) {
        channel.publish({ action: "add", text: newTodoText.trim() });
        setNewTodoText("");
      }
    },
    [channel, newTodoText]
  );

  const handleToggle = useCallback(
    (todoId: string) => {
      channel.publish({ action: "toggle", todoId });
    },
    [channel]
  );

  const handleDelete = useCallback(
    (todoId: string) => {
      channel.publish({ action: "delete", todoId });
    },
    [channel]
  );

  return (
    <div className="todo-list">
      <h2>Todo List: {listId}</h2>
      
      <form onSubmit={handleAddTodo} className="add-todo-form">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          placeholder="What needs to be done?"
        />
        <button type="submit">Add</button>
      </form>

      <ul className="todos">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </ul>

      {todos.length === 0 && (
        <p className="empty-message">No todos yet. Add one above!</p>
      )}
    </div>
  );
}
