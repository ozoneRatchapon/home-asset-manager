export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  created_at: string;
}

export interface CreateCategoryRequest {
  name: string;
  icon?: string;
  color?: string;
}
