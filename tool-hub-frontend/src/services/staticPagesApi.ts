import { StaticPage, StaticPageFormData, ApiResponse } from "@/types/staticPage";

const BASE_URL = "https://thedapachecker.com/api/v1/static-pages";

const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  
  const text = await response.text();
  throw new Error(text || `Request failed with status ${response.status}`);
};

export const staticPagesApi = {
  async getAll(): Promise<ApiResponse<StaticPage[]>> {
    const response = await fetch(BASE_URL);
    return handleResponse<StaticPage[]>(response);
  },

  async getBySlug(slug: string): Promise<ApiResponse<StaticPage>> {
    const response = await fetch(`${BASE_URL}/slug/${encodeURIComponent(slug)}`);
    return handleResponse<StaticPage>(response);
  },

  async getById(id: string): Promise<ApiResponse<StaticPage>> {
    const response = await fetch(`${BASE_URL}/${id}`);
    return handleResponse<StaticPage>(response);
  },

  async create(data: StaticPageFormData): Promise<ApiResponse<StaticPage>> {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return handleResponse<StaticPage>(response);
  },

  async update(id: string, data: Partial<StaticPageFormData>): Promise<ApiResponse<StaticPage>> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return handleResponse<StaticPage>(response);
  },

  async delete(id: string): Promise<ApiResponse<null>> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
    return handleResponse<null>(response);
  },
};
