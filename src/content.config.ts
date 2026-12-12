import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const gallery = defineCollection({
  loader: file('src/assets/gallery.json', {
    // JSON nests the array under "gallery" and has no ids,
    // so unwrap it and generate an id from the title.
    parser: (text) =>
      JSON.parse(text).gallery.map((item: { title: string }) => ({
        ...item,
        id: slugify(item.title),
      })),
  }),
  schema: z.object({
    src: z.string(),
    alt: z.string(),
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
  }),
});

export const collections = { gallery };