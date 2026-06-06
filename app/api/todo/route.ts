import { connectDB } from "@/config/db";
import Todo from "@/models/todo.model";
import { HTTP } from "@/constants/http-status";
import { success } from "@/utils/api-response";
import { catchApi } from "@/utils/catch-api";
import { createTodoSchema } from "@/validations/todo.validation";

export const POST = catchApi(async (req) => {
  await connectDB();

  const body: unknown = await req.json();
  const data = createTodoSchema.parse(body);
  const todo = await Todo.create(data);

  return success(todo, HTTP.CREATED);
});

export const GET = catchApi(async () => {
  await connectDB();

  const todos = await Todo.find().sort({ createdAt: -1 });

  return success(todos);
});
