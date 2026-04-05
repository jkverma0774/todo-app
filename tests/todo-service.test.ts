import { describe, expect, it } from "vitest";

import {
  createTodo,
  removeTodo,
  setTodoCompleted,
  updateTodoTitle,
  type TodoStore,
} from "../lib/todo-service";
import type { Todo } from "../lib/todo-types";

function createMemoryStore(seed: Todo[] = []): TodoStore {
  let todos = [...seed];

  return {
    async listTodos() {
      return todos;
    },

    async createTodo({ title }) {
      const todo = {
        id: crypto.randomUUID(),
        title,
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      todos = [todo, ...todos];
      return todo;
    },

    async updateTodoTitle(id, title) {
      const todo = todos.find((item) => item.id === id);

      if (!todo) {
        return null;
      }

      todo.title = title;
      todo.updatedAt = new Date();
      return todo;
    },

    async setTodoCompleted(id, completed) {
      const todo = todos.find((item) => item.id === id);

      if (!todo) {
        return null;
      }

      todo.completed = completed;
      todo.updatedAt = new Date();
      return todo;
    },

    async deleteTodo(id) {
      const initialLength = todos.length;
      todos = todos.filter((todo) => todo.id !== id);
      return todos.length !== initialLength;
    },
  };
}

describe("todo service", () => {
  it("creates a todo with a trimmed title", async () => {
    const store = createMemoryStore();
    const result = await createTodo(store, "  Build landing page  ");

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.todo?.title).toBe("Build landing page");
      expect(result.todo?.completed).toBe(false);
    }
  });

  it("rejects empty todo titles", async () => {
    const store = createMemoryStore();
    const result = await createTodo(store, "   ");

    expect(result).toEqual({
      success: false,
      error: "Please enter a todo title.",
    });
  });

  it("updates an existing todo title", async () => {
    const store = createMemoryStore([
      {
        id: "todo-1",
        title: "Old title",
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    const result = await updateTodoTitle(store, "todo-1", "  New title ");

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.todo?.title).toBe("New title");
    }
  });

  it("toggles a todo to completed", async () => {
    const store = createMemoryStore([
      {
        id: "todo-2",
        title: "Ship feature",
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    const result = await setTodoCompleted(store, "todo-2", true);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.todo?.completed).toBe(true);
    }
  });

  it("deletes a todo", async () => {
    const store = createMemoryStore([
      {
        id: "todo-3",
        title: "Delete me",
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    const result = await removeTodo(store, "todo-3");

    expect(result).toEqual({ success: true });
    await expect(store.listTodos()).resolves.toEqual([]);
  });
});
