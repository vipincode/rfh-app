import axios from "axios";

export const getTodos = async () => {
  const { data } = await axios.get("/api/todo");
  return data;
};

export const createTodo = async (title: string) => {
  const { data } = await axios.post("/api/todo", {
    title,
  });

  return data;
};

export const deleteTodo = async (id: string) => {
  const { data } = await axios.delete(`/api/todo/${id}`);
  return data;
};

export const updateTodo = async (
  id: string,
  completed: boolean
) => {
  const { data } = await axios.patch(`/api/todo/${id}`, {
    completed,
  });

  return data;
};

export const editTodo = async (id: string, title: string) => {
  const { data } = await axios.patch(`/api/todo/${id}`, { title });
  return data;
};
