import { SiteSettings, ApiResponse } from "@/types/settings";

const BASE_URL = "https://thedapachecker.com/api/v1/settings";

const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  
  const text = await response.text();
  throw new Error(text || `Request failed with status ${response.status}`);
};

export const settingsApi = {
  async get(): Promise<ApiResponse<SiteSettings>> {
    const response = await fetch(BASE_URL);
    return handleResponse<SiteSettings>(response);
  },

  async update(data: Partial<SiteSettings>): Promise<ApiResponse<SiteSettings>> {
    const response = await fetch(BASE_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return handleResponse<SiteSettings>(response);
  }
};
