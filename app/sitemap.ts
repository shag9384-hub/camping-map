import type { MetadataRoute } from "next";
import { camps, meta, regions } from "@/lib/data";
import { THEMES } from "@/lib/themes";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const lastModified = new Date(`${meta.collectedAt}T09:00:00+09:00`);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${base}/guide`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/guide/types`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/guide/facility`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/about`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];

  const regionPages: MetadataRoute.Sitemap = regions.map((r) => ({
    url: `${base}/region/${r.slug}`,
    lastModified,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const sigunguPages: MetadataRoute.Sitemap = regions.flatMap((r) =>
    r.sigungu.map((sg) => ({
      url: `${base}/region/${r.slug}/${sg.slug}`,
      lastModified,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }))
  );

  const themePages: MetadataRoute.Sitemap = THEMES.map((t) => ({
    url: `${base}/theme/${t.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const campPages: MetadataRoute.Sitemap = camps.filter((c) => c.detail).map((c) => ({
    url: `${base}/camp/${c.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticPages, ...regionPages, ...sigunguPages, ...themePages, ...campPages];
}
