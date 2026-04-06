"use client";

import { useActionState, useDeferredValue, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  createTodoAction,
  deleteTodoAction,
  toggleTodoAction,
  updateTodoAction,
} from "@/app/actions";
import { initialFormState } from "@/app/form-state";
import type { Todo, TodoFilter, TodoMutationResult } from "@/lib/todo-types";
import { filterTodos } from "@/lib/todo-utils";

import { TodoSubmitButton } from "./todo-submit-button";

type TodoAppProps = {
  initialTodos: Todo[];
  dbError: string | null;
};

const filters: TodoFilter[] = ["all", "active", "completed"];

export function TodoApp({ initialTodos, dbError }: TodoAppProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [message, setMessage] = useState<string | null>(dbError);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [formState, formAction] = useActionState(createTodoAction, initialFormState);
  const deferredFilter = useDeferredValue(filter);
  const visibleTodos = filterTodos(initialTodos, deferredFilter);
  const activeCount = initialTodos.filter((todo) => !todo.completed).length;
  const completedCount = initialTodos.length - activeCount;

  useEffect(() => {
    if (formState.success) {
      formRef.current?.reset();
      setMessage(null);
      router.refresh();
    } else if (formState.error) {
      setMessage(formState.error);
    }
  }, [formState, router]);

  async function executeMutation(
    id: string,
    mutation: Promise<TodoMutationResult>,
    onSuccess?: () => void
  ) {
    setBusyId(id);

    try {
      const result = await mutation;

      if (!result.success) {
        setMessage(result.error);
        return;
      }

      setMessage(null);
      onSuccess?.();
      router.refresh();
    } finally {
      setBusyId((currentId) => (currentId === id ? null : currentId));
    }
  }

  function startEdit(todo: Todo) {
    setEditingId(todo.id);
    setDraftTitle(todo.title);
    setMessage(null);
  }

  function saveEdit(todo: Todo) {
    const nextTitle = draftTitle;

    if (nextTitle.trim() === todo.title.trim()) {
      setEditingId(null);
      setDraftTitle("");
      return;
    }

    startTransition(() => {
      void executeMutation(todo.id, updateTodoAction({ id: todo.id, title: nextTitle }), () => {
        setEditingId(null);
        setDraftTitle("");
      });
    });
  }

  return (
    <main className="grain relative flex min-h-screen flex-col overflow-hidden px-5 py-8 sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8">
        <section className="relative overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--panel)] px-6 py-7 shadow-[var(--shadow)] backdrop-blur md:px-8 md:py-9">
          <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--accent-soft)] blur-3xl" />
          <div className="absolute bottom-0 left-0 h-28 w-28 rounded-tr-[4rem] bg-[rgba(255,255,255,0.16)]" />
          <div className="relative grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
            <div className="space-y-4">
              <p className="inline-flex rounded-full border border-[var(--line)] bg-white/45 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
                Neon x Vercel MVP
              </p>
              <div className="space-y-3">
                <h1 className="max-w-2xl text-4xl font-semibold tracking-[-0.04em] text-[var(--foreground)] md:text-6xl">
                  Keep the list sharp and the day moving.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-[var(--muted)] md:text-lg">
                  Task Mint gives you one clean place to capture work, finish it, and move on without
                  carrying a bloated backlog around.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <StatCard label="Total tasks" value={String(initialTodos.length).padStart(2, "0")} />
              <StatCard label="Still active" value={String(activeCount).padStart(2, "0")} />
              <StatCard label="Completed" value={String(completedCount).padStart(2, "0")} />
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.3fr]">
          <div className="space-y-6">
            <article className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--panel-strong)] p-6 shadow-[var(--shadow)]">
              <div className="mb-4 space-y-2">
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">
                  New task
                </p>
                <h2 className="text-2xl font-semibold tracking-[-0.03em]">Capture the next concrete step.</h2>
              </div>

              <form ref={formRef} action={formAction} className="space-y-4">
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-[var(--muted)]">Task title</span>
                  <input
                    name="title"
                    placeholder="Ship the landing page"
                    className="h-14 w-full rounded-[1.25rem] border border-[var(--line)] bg-white/80 px-4 text-base outline-none ring-0 placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)]"
                    autoComplete="off"
                    disabled={Boolean(dbError)}
                  />
                </label>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm leading-6 text-[var(--muted)]">
                    Titles are trimmed automatically and empty tasks are rejected.
                  </p>
                  <TodoSubmitButton />
                </div>
              </form>
            </article>

            <article className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--panel)] p-6 shadow-[var(--shadow)]">
              <div className="flex flex-wrap gap-2">
                {filters.map((option) => {
                  const selected = filter === option;
                  const total =
                    option === "all"
                      ? initialTodos.length
                      : option === "active"
                        ? activeCount
                        : completedCount;

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFilter(option)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold capitalize ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-[var(--line)] bg-white/60 text-[var(--foreground)] hover:border-[var(--accent)]"
                      }`}
                    >
                      {option} · {total}
                    </button>
                  );
                })}
              </div>
            </article>

            {message ? (
              <article className="rounded-[1.5rem] border border-[rgba(180,81,60,0.24)] bg-[rgba(180,81,60,0.08)] px-5 py-4 text-sm leading-6 text-[var(--danger)]">
                {message}
              </article>
            ) : null}
          </div>

          <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--panel)] p-6 shadow-[var(--shadow)]">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">
                  Current list
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                  {deferredFilter === "all"
                    ? "Everything in motion"
                    : deferredFilter === "active"
                      ? "Work that still needs your push"
                      : "Already wrapped"}
                </h2>
              </div>
              <p className="text-sm text-[var(--muted)]">
                {visibleTodos.length} {visibleTodos.length === 1 ? "task" : "tasks"}
              </p>
            </div>

            {visibleTodos.length === 0 ? (
              <EmptyState hasTodos={initialTodos.length > 0} dbError={dbError} />
            ) : (
              <ul className="space-y-3">
                {visibleTodos.map((todo) => {
                  const currentlyEditing = editingId === todo.id;
                  const isBusy = busyId === todo.id && isPending;

                  return (
                    <li
                      key={todo.id}
                      className={`rounded-[1.5rem] border px-4 py-4 shadow-sm ${
                        todo.completed
                          ? "border-[rgba(31,122,93,0.18)] bg-[rgba(31,122,93,0.08)]"
                          : "border-[var(--line)] bg-white/75"
                      }`}
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <button
                            type="button"
                            disabled={isBusy || Boolean(dbError)}
                            onClick={() =>
                              startTransition(() => {
                                void executeMutation(
                                  todo.id,
                                  toggleTodoAction({ id: todo.id, completed: !todo.completed })
                                );
                              })
                            }
                            className={`mt-1 h-6 w-6 rounded-full border ${
                              todo.completed
                                ? "border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_0_4px_rgba(31,122,93,0.14)]"
                                : "border-[var(--line)] bg-white"
                            }`}
                            aria-label={todo.completed ? "Mark todo as active" : "Mark todo as completed"}
                          >
                            <span className="sr-only">{todo.completed ? "Undo" : "Complete"}</span>
                          </button>

                          <div className="min-w-0 flex-1">
                            {currentlyEditing ? (
                              <input
                                value={draftTitle}
                                autoFocus
                                onChange={(event) => setDraftTitle(event.target.value)}
                                onBlur={() => saveEdit(todo)}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter") {
                                    event.preventDefault();
                                    saveEdit(todo);
                                  }

                                  if (event.key === "Escape") {
                                    setEditingId(null);
                                    setDraftTitle("");
                                    setMessage(null);
                                  }
                                }}
                                className="w-full rounded-2xl border border-[var(--accent)] bg-white px-3 py-2 text-base outline-none"
                              />
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEdit(todo)}
                                  className="max-w-full text-left"
                                  disabled={Boolean(dbError)}
                                >
                                  <span
                                    className={`block break-words text-lg font-medium ${
                                      todo.completed ? "text-[var(--muted)] line-through" : "text-[var(--foreground)]"
                                    }`}
                                  >
                                    {todo.title}
                                  </span>
                                </button>
                                <p className="mt-1 text-sm text-[var(--muted)]">
                                  Updated {todo.updatedAt.toLocaleDateString()}
                                </p>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {!currentlyEditing ? (
                            <button
                              type="button"
                              onClick={() => startEdit(todo)}
                              disabled={isBusy || Boolean(dbError)}
                              className="rounded-full border border-[var(--line)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:border-[var(--accent)]"
                            >
                              Edit
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setDraftTitle("");
                                setMessage(null);
                              }}
                              className="rounded-full border border-[var(--line)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--foreground)]"
                            >
                              Cancel
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy || Boolean(dbError)}
                            onClick={() =>
                              startTransition(() => {
                                void executeMutation(todo.id, deleteTodoAction({ id: todo.id }), () => {
                                  if (editingId === todo.id) {
                                    setEditingId(null);
                                    setDraftTitle("");
                                  }
                                });
                              })
                            }
                            className="rounded-full border border-[rgba(180,81,60,0.18)] bg-[rgba(180,81,60,0.06)] px-4 py-2 text-sm font-semibold text-[var(--danger)] hover:bg-[rgba(180,81,60,0.12)]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--line)] bg-white/55 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-[-0.05em]">{value}</p>
    </div>
  );
}

function EmptyState({ hasTodos, dbError }: { hasTodos: boolean; dbError: string | null }) {
  if (dbError) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-[var(--line)] bg-white/55 px-5 py-8 text-sm leading-7 text-[var(--muted)]">
        <p className="text-lg font-semibold text-[var(--foreground)]">Connect Neon to unlock the list.</p>
        <p className="mt-2">
          Add <code>DATABASE_URL</code> to <code>.env.local</code>, run <code>npm run db:generate</code>, then{" "}
          <code>npm run db:migrate</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[1.5rem] border border-dashed border-[var(--line)] bg-white/55 px-5 py-8 text-sm leading-7 text-[var(--muted)]">
      <p className="text-lg font-semibold text-[var(--foreground)]">
        {hasTodos ? "Nothing matches this filter." : "Your list is clear."}
      </p>
      <p className="mt-2">
        {hasTodos
          ? "Switch filters or add a fresh task to keep momentum."
          : "Add the first task on the left and the app will keep it synced with Neon."}
      </p>
    </div>
  );
}
