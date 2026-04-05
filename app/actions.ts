"use server";

import { revalidatePath } from "next/cache";

import { databaseTodoStore } from "@/lib/db/todo-store";
import {
  createTodo,
  removeTodo,
  setTodoCompleted,
  updateTodoTitle,
} from "@/lib/todo-service";
import type { FormActionState } from "@/lib/todo-types";

export const initialFormState: FormActionState = {
  success: false,
  error: null,
};

export async function createTodoAction(
  _previousState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const title = formData.get("title");
  const result = await createTodo(databaseTodoStore, typeof title === "string" ? title : "");

  if (!result.success) {
    return {
      success: false,
      error: result.error,
    };
  }

  revalidatePath("/");

  return {
    success: true,
    error: null,
  };
}

export async function updateTodoAction(input: { id: string; title: string }) {
  const result = await updateTodoTitle(databaseTodoStore, input.id, input.title);

  if (result.success) {
    revalidatePath("/");
  }

  return result;
}

export async function toggleTodoAction(input: { id: string; completed: boolean }) {
  const result = await setTodoCompleted(databaseTodoStore, input.id, input.completed);

  if (result.success) {
    revalidatePath("/");
  }

  return result;
}

export async function deleteTodoAction(input: { id: string }) {
  const result = await removeTodo(databaseTodoStore, input.id);

  if (result.success) {
    revalidatePath("/");
  }

  return result;
}
