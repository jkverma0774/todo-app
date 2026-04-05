export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type TodoFilter = "all" | "active" | "completed";

export type TodoMutationResult =
  | {
      success: true;
      todo?: Todo;
    }
  | {
      success: false;
      error: string;
    };

export type FormActionState = {
  success: boolean;
  error: string | null;
};
