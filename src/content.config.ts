import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lista = z.array(z.string()).min(1);

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    excerpt: z.string(),
    keyword: z.string(),
    categoria: z.enum(['correo', 'ia-con-control', 'seguimiento', 'artistas-y-eventos']),
    orden: z.number(),
    ejemplo: z.boolean().default(true),
    respuesta: z.string(),
    control: z.object({ ia: lista, tu: lista, nunca: lista }),
    faq: z.array(z.object({ p: z.string(), r: z.string() })).min(1),
    cta: z.string(),
    servicio: z.string(),
    fecha: z.coerce.date().optional(),
  }),
});

export const collections = { blog };
