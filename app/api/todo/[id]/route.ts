import { connectDB } from "@/config/db";
import Todo from "@/models/todo.model";
import { success } from "@/utils/api-response";
import { catchApi } from "@/utils/catch-api";
import { updateTodoSchema } from "@/validations/todo.validation";

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = catchApi<Ctx>(async (_req, { params }) => {
  const { id } = await params;
  await connectDB();

  await Todo.findByIdAndDelete(id);

  return success(null);
});

export const PATCH = catchApi<Ctx>(async (req, { params }) => {
  const { id } = await params;
  await connectDB();

  const body: unknown = await req.json();
  const data = updateTodoSchema.parse(body);

  const todo = await Todo.findByIdAndUpdate(id, data, { returnDocument: "after" });

  return success(todo);
});
