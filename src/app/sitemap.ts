import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://kavi.live";
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/#projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/#experience`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/#blogs`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/#graveyard`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];
}
