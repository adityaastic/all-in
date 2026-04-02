import { Article, ArticleFormData, ApiResponse } from "@/types/article";

const BASE_URL = "https://thedapachecker.com/api/v1/articles";

const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  
  const text = await response.text();
  throw new Error(text || `Request failed with status ${response.status}`);
};

export const articlesApi = {
  async getAll(): Promise<ApiResponse<Article[]>> {
    const response = await fetch(BASE_URL);
    return handleResponse<Article[]>(response);
  },

  async getByRoutePath(routePath: string): Promise<ApiResponse<Article[]>> {
    const response = await fetch(`${BASE_URL}?routePath=${encodeURIComponent(routePath)}`);
    return handleResponse<Article[]>(response);
  },

  async create(data: ArticleFormData): Promise<ApiResponse<Article>> {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return handleResponse<Article>(response);
  },

  async update(id: string, data: Partial<ArticleFormData>): Promise<ApiResponse<Article>> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return handleResponse<Article>(response);
  },

  async delete(id: string): Promise<ApiResponse<null>> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
    return handleResponse<null>(response);
  },
};
