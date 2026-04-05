import { TodoApp } from "@/components/todo-app";
import { databaseTodoStore } from "@/lib/db/todo-store";
import { listTodos } from "@/lib/todo-service";
import type { Todo } from "@/lib/todo-types";

export const dynamic = "force-dynamic";

export default async function Home() {
  let todos: Todo[] = [];
  let dbError: string | null = null;

  try {
    todos = await listTodos(databaseTodoStore);
  } catch (error) {
    dbError =
      error instanceof Error
        ? error.message
        : "The database is not ready yet. Add DATABASE_URL to continue.";
  }

  return <TodoApp initialTodos={todos} dbError={dbError} />;
}
