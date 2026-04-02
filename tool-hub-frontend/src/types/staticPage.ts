export interface StaticPageSeoMetadata {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
}

export interface StaticPage {
  _id: string;
  slug: string;
  title: string;
  content: string;
  seoMetadata: StaticPageSeoMetadata;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaticPageFormData {
  slug: string;
  title: string;
  content: string;
  seoMetadata: StaticPageSeoMetadata;
  isActive?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
