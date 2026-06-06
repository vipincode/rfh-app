import { connectDB } from "@/lib/mongodb";
import Todo from "@/models/Todo";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await connectDB();

  await Todo.findByIdAndDelete(id);

  return Response.json({ success: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await connectDB();

  const body = await req.json();

  const todo = await Todo.findByIdAndUpdate(id, body, {
    returnDocument: "after",
  });

  return Response.json(todo);
}
