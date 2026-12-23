// Imágenes del club en la ficha del admin (`images` de GET /admin/clubs/:id), aparte para no agrandar admin.ts.

/** Una imagen ya procesada por la API (WebP), con su tamaño real. */
export interface ClubImage {
  url: string;
  width: number;
  height: number;
}

/** Lo que subió el club desde su panel: es lo mismo que ve el jugador en su link. */
export interface ClubImages {
  logo: ClubImage | null;
  banner: ClubImage | null;
  photos: (ClubImage & { id: string })[];
}
