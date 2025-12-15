export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface TodoState {
  items: Todo[];
}

// Simple in-memory database
const store = new Map<string, TodoState>();

export const db = {
  getTodos(listId: string): TodoState {
    if (!store.has(listId)) {
      store.set(listId, { items: [] });
    }
    return store.get(listId)!;
  },

  addTodo(listId: string, text: string): Todo {
    const state = this.getTodos(listId);
    const todo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    state.items.push(todo);
    return todo;
  },

  toggleTodo(listId: string, todoId: string): Todo | null {
    const state = this.getTodos(listId);
    const todo = state.items.find((t) => t.id === todoId);
    if (todo) {
      todo.completed = !todo.completed;
      return todo;
    }
    return null;
  },

  deleteTodo(listId: string, todoId: string): boolean {
    const state = this.getTodos(listId);
    const index = state.items.findIndex((t) => t.id === todoId);
    if (index !== -1) {
      state.items.splice(index, 1);
      return true;
    }
    return false;
  },
};
