import type { MetadataRoute } from "next";
import { ALGORITHMS } from "@/lib/algorithms";
import { ALL_COURSE_LESSONS } from "@/lib/course";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/learn", "/roadmap", "/cheatsheet", "/compare", "/playground"];
  return [
    ...pages.map((path) => ({ url: `${SITE_URL}${path}`, priority: path ? 0.7 : 1 })),
    ...ALGORITHMS.map((alg) => ({ url: `${SITE_URL}/visualizer/${alg.id}`, priority: 0.9 })),
    ...ALL_COURSE_LESSONS.map((lesson) => ({ url: `${SITE_URL}/learn/${lesson.id}`, priority: 0.6 })),
  ];
}
