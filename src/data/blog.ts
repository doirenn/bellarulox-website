import { getCollection, type CollectionEntry } from 'astro:content';

export const categorias = {
  correo: {
    nombre: 'Correo bajo control',
    descripcion: 'Ideas para ordenar tus bandejas de entrada y encontrar lo importante sin perder el control.',
    color: '#EBDDFA',
  },
  'ia-con-control': {
    nombre: 'IA con control para equipos pequeños',
    descripcion: 'Criterios para incorporar la IA al trabajo diario de tu equipo con límites claros.',
    color: '#FBD5E4',
  },
  seguimiento: {
    nombre: 'Seguimiento de contratos y vencimientos',
    descripcion: 'Formas de dar seguimiento a contratos, propuestas y fechas importantes de tu negocio.',
    color: '#FBE9A6',
  },
  'artistas-y-eventos': {
    nombre: 'Artistas, speakers y eventos',
    descripcion: 'Procesos para coordinar artistas, conferencistas y eventos con menos tareas repetitivas.',
    color: '#FBE9A6',
  },
} as const;

export type Categoria = keyof typeof categorias;
export type Articulo = CollectionEntry<'blog'>;

export async function obtenerArticulos() {
  const articulos = await getCollection('blog');
  return articulos.sort((a, b) => a.data.orden - b.data.orden);
}

export function tiempoLectura(a: Articulo) {
  const d = a.data;
  const texto = [
    a.body ?? '',
    d.respuesta,
    ...d.control.ia,
    ...d.control.tu,
    ...d.control.nunca,
    ...d.faq.flatMap((f) => [f.p, f.r]),
  ].join(' ');
  return Math.max(1, Math.ceil(texto.trim().split(/\s+/).length / 200));
}

export function jsonSeguro(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
