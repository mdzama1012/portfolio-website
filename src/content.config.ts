import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  // loader: file("src/content/projects.json"),
  loader: glob({ base: "src/content/projects", pattern: "*.md" }),

  // This property is optional, but recommended to ensure typesafety and intellisense
  schema: z.object({
    name: z.string(),
    description: z.string(),
    technologies: z.array(z.string()),
    github: z.url(),
  }),
});

export const collections = { projects };
