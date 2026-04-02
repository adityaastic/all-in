import axios from "axios";

// Determine absolute base URL dynamically depending on dev/prod
const BASE_URL = import.meta.env.VITE_API_URL || 
  (window.location.hostname === 'localhost' ? 'http://localhost:5000/api/v1' : 'https://thedapachecker.com/api/v1');

const api = axios.create({
  baseURL: `${BASE_URL}/tools-directory`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const toolsDirectoryApi = {
  // Public
  getPublicDirectory: async () => {
    const res = await api.get("/public");
    return res.data;
  },

  // Seed Tool (ADMIN ONLY - USE WITH CAUTION)
  seedDatabase: async (payload: any) => {
    const res = await api.post("/seed", { payload });
    return res.data;
  },

  // Categories CRUD
  getCategories: async () => {
    const res = await api.get("/categories");
    return res.data;
  },
  createCategory: async (data: any) => {
    const res = await api.post("/categories", data);
    return res.data;
  },
  updateCategory: async (id: string, data: any) => {
    const res = await api.put(`/categories/${id}`, data);
    return res.data;
  },
  deleteCategory: async (id: string) => {
    const res = await api.delete(`/categories/${id}`);
    return res.data;
  },

  // Tools CRUD
  getTools: async (categoryId?: string) => {
    const url = categoryId ? `/tools?category=${categoryId}` : "/tools";
    const res = await api.get(url);
    return res.data;
  },
  createTool: async (data: any) => {
    const res = await api.post("/tools", data);
    return res.data;
  },
  updateTool: async (id: string, data: any) => {
    const res = await api.put(`/tools/${id}`, data);
    return res.data;
  },
  deleteTool: async (id: string) => {
    const res = await api.delete(`/tools/${id}`);
    return res.data;
  },
};
