import type { Todo, TodoMutationResult } from "./todo-types";
import { normalizeTodoTitle } from "./todo-utils";

export interface TodoStore {
  listTodos(): Promise<Todo[]>;
  createTodo(input: { title: string }): Promise<Todo>;
  updateTodoTitle(id: string, title: string): Promise<Todo | null>;
  setTodoCompleted(id: string, completed: boolean): Promise<Todo | null>;
  deleteTodo(id: string): Promise<boolean>;
}

export async function listTodos(store: TodoStore) {
  return store.listTodos();
}

export async function createTodo(store: TodoStore, rawTitle: string): Promise<TodoMutationResult> {
  const title = normalizeTodoTitle(rawTitle);

  if (!title) {
    return { success: false, error: "Please enter a todo title." };
  }

  const todo = await store.createTodo({ title });
  return { success: true, todo };
}

export async function updateTodoTitle(
  store: TodoStore,
  id: string,
  rawTitle: string
): Promise<TodoMutationResult> {
  const title = normalizeTodoTitle(rawTitle);

  if (!title) {
    return { success: false, error: "Todo titles cannot be empty." };
  }

  const todo = await store.updateTodoTitle(id, title);

  if (!todo) {
    return { success: false, error: "We couldn't find that todo." };
  }

  return { success: true, todo };
}

export async function setTodoCompleted(
  store: TodoStore,
  id: string,
  completed: boolean
): Promise<TodoMutationResult> {
  const todo = await store.setTodoCompleted(id, completed);

  if (!todo) {
    return { success: false, error: "We couldn't find that todo." };
  }

  return { success: true, todo };
}

export async function removeTodo(store: TodoStore, id: string): Promise<TodoMutationResult> {
  const deleted = await store.deleteTodo(id);

  if (!deleted) {
    return { success: false, error: "We couldn't find that todo." };
  }

  return { success: true };
}
