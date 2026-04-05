import { describe, expect, it } from "vitest";

import { filterTodos, normalizeTodoTitle } from "../lib/todo-utils";
import type { Todo } from "../lib/todo-types";

const sampleTodos: Todo[] = [
  {
    id: "1",
    title: "Write docs",
    completed: false,
    createdAt: new Date("2025-01-01T00:00:00.000Z"),
    updatedAt: new Date("2025-01-01T00:00:00.000Z"),
  },
  {
    id: "2",
    title: "Ship feature",
    completed: true,
    createdAt: new Date("2025-01-02T00:00:00.000Z"),
    updatedAt: new Date("2025-01-02T00:00:00.000Z"),
  },
];

describe("normalizeTodoTitle", () => {
  it("trims surrounding whitespace", () => {
    expect(normalizeTodoTitle("  Launch Vercel deploy  ")).toBe("Launch Vercel deploy");
  });

  it("rejects empty titles", () => {
    expect(normalizeTodoTitle("   ")).toBeNull();
  });
});

describe("filterTodos", () => {
  it("returns all todos for the all filter", () => {
    expect(filterTodos(sampleTodos, "all")).toEqual(sampleTodos);
  });

  it("returns only active todos", () => {
    expect(filterTodos(sampleTodos, "active")).toEqual([sampleTodos[0]]);
  });

  it("returns only completed todos", () => {
    expect(filterTodos(sampleTodos, "completed")).toEqual([sampleTodos[1]]);
  });
});
