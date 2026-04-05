import "server-only";

import { desc, eq } from "drizzle-orm";

import type { TodoStore } from "@/lib/todo-service";

import { getDb } from "./index";
import { todos } from "./schema";

export const databaseTodoStore: TodoStore = {
  async listTodos() {
    const db = getDb();
    return db.select().from(todos).orderBy(desc(todos.createdAt));
  },

  async createTodo({ title }) {
    const db = getDb();
    const [todo] = await db.insert(todos).values({ title }).returning();
    return todo;
  },

  async updateTodoTitle(id, title) {
    const db = getDb();
    const [todo] = await db
      .update(todos)
      .set({ title, updatedAt: new Date() })
      .where(eq(todos.id, id))
      .returning();

    return todo ?? null;
  },

  async setTodoCompleted(id, completed) {
    const db = getDb();
    const [todo] = await db
      .update(todos)
      .set({ completed, updatedAt: new Date() })
      .where(eq(todos.id, id))
      .returning();

    return todo ?? null;
  },

  async deleteTodo(id) {
    const db = getDb();
    const deleted = await db.delete(todos).where(eq(todos.id, id)).returning({ id: todos.id });
    return deleted.length > 0;
  },
};
