import { MetadataRoute } from "next";
import { STUDIO_INFO } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = STUDIO_INFO.siteUrl;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
