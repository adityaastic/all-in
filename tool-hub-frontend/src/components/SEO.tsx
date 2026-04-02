import { useEffect } from "react";
import { useLocation } from "react-router-dom";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  canonicalUrl?: string;
}

export const SEO = ({
  title,
  description,
  keywords,
  ogTitle,
  ogDescription,
  ogImage,
  twitterTitle,
  twitterDescription,
  canonicalUrl,
}: SEOProps) => {
  const location = useLocation();

  useEffect(() => {
    // Update Title
    if (title) {
      document.title = title;
    }

    // Update Meta Description
    const updateMetaTag = (name: string, content: string, attr: string = "name") => {
      let tag = document.querySelector(`meta[${attr}="${name}"]`);
      if (tag) {
        tag.setAttribute("content", content);
      } else if (content) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, name);
        tag.setAttribute("content", content);
        document.head.appendChild(tag);
      }
    };

    if (title) {
      updateMetaTag("title", title);
    }
    updateMetaTag("description", description || "");
    updateMetaTag("keywords", keywords?.join(", ") || "");
    
    // Open Graph
    updateMetaTag("og:title", ogTitle || title || "", "property");
    updateMetaTag("og:description", ogDescription || description || "", "property");
    if (ogImage) updateMetaTag("og:image", ogImage, "property");
    
    // Twitter
    updateMetaTag("twitter:title", twitterTitle || title || "");
    updateMetaTag("twitter:description", twitterDescription || description || "");
    updateMetaTag("twitter:card", "summary_large_image");

    // Canonical
    const currentUrl = canonicalUrl || `https://thedapachecker.com${location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute("href", currentUrl);
    } else {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      canonical.setAttribute("href", currentUrl);
      document.head.appendChild(canonical);
    }
  }, [title, description, keywords?.join(","), ogTitle, ogDescription, ogImage, twitterTitle, twitterDescription, canonicalUrl, location.pathname]);

  return null;
};
