import api from "./client";
import type { Category, CreateCategoryRequest } from "../types/category";

export const getCategories = async (): Promise<Category[]> => {
  const { data } = await api.get("/categories");
  return data;
};

export const createCategory = async (
  payload: CreateCategoryRequest,
): Promise<Category> => {
  const { data } = await api.post("/categories", payload);
  return data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${id}`);
};
