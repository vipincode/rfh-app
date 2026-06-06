import { connectDB } from "@/lib/mongodb";
import Todo from "@/models/Todo";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    const todo = await Todo.create(body);

    return NextResponse.json(todo);
  } catch {
    return NextResponse.json(
      { message: "Error creating todo" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();

    const todos = await Todo.find().sort({
      createdAt: -1,
    });

    return NextResponse.json(todos);
  } catch {
    return NextResponse.json(
      { message: "Error fetching todos" },
      { status: 500 }
    );
  }
}
