export interface FooterLink {
  name: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface SocialLink {
  name: string;
  icon: string;
  href: string;
}

export interface SiteSettings {
  general: {
    siteName: string;
    siteDescription: string;
    logoUrl?: string;
    faviconUrl?: string;
  };
  footer: {
    copyrightText: string;
    columns: FooterColumn[];
    socialLinks: SocialLink[];
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
