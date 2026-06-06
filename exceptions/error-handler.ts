import { NextResponse } from "next/server";
import z, { ZodError } from "zod";

import { AppError } from "./app-error";

export function handleError(error: unknown) {
  console.error(error);

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: error.statusCode,
      },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed",

        errors: z.treeifyError(error),
      },
      {
        status: 422,
      },
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "Internal server error",
    },
    {
      status: 500,
    },
  );
}
