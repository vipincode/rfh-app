import axios from "axios";

import type { ApiResponse } from "@/utils/api-response";
import type { Todo } from "@/types/todo";

export const getTodos = async (): Promise<Todo[]> => {
  const { data: res } = await axios.get<ApiResponse<Todo[]>>("/api/todo");
  return res.data;
};

export const createTodo = async (title: string): Promise<Todo> => {
  const { data: res } = await axios.post<ApiResponse<Todo>>("/api/todo", { title });
  return res.data;
};

export const deleteTodo = async (id: string): Promise<void> => {
  await axios.delete(`/api/todo/${id}`);
};

export const updateTodo = async (id: string, completed: boolean): Promise<Todo> => {
  const { data: res } = await axios.patch<ApiResponse<Todo>>(`/api/todo/${id}`, { completed });
  return res.data;
};

export const editTodo = async (id: string, title: string): Promise<Todo> => {
  const { data: res } = await axios.patch<ApiResponse<Todo>>(`/api/todo/${id}`, { title });
  return res.data;
};
