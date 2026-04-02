export interface SeoMetadata {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
}

export interface ApiUsage {
  endpoint: string;
  method: string;
}

export interface Article {
  _id: string;
  routePath: string;
  title: string;
  description: string;
  content: string;
  headings: string[];
  subheadings: string[];
  seoMetadata: SeoMetadata;
  apiUsage: ApiUsage;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleFormData {
  routePath: string;
  title: string;
  description: string;
  content: string;
  headings: string[];
  subheadings: string[];
  seoMetadata: SeoMetadata;
  apiUsage: ApiUsage;
}

export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}
