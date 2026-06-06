import { NextResponse } from "next/server";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export function success(data: unknown, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    {
      status,
    },
  );
}

export function error(message: string, status = 400) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
    },
  );
}
