import type { ClubImage, ClubImages } from '@/lib/types/club-images';

/**
 * Logo, banner y fotos que subió el club, para revisarlos desde la ficha. Solo lectura: los sube y los cambia el dueño
 * desde su panel. Cada imagen abre en otra pestaña a tamaño completo.
 */
export function ClubImagesSection({ clubName, images }: { clubName: string; images: ClubImages }) {
  const { logo, banner, photos } = images;
  const empty = !logo && !banner && photos.length === 0;

  return (
    <section className="flex flex-col gap-3" aria-labelledby="images-title">
      <div>
        <h2 id="images-title" className="text-lg font-semibold">
          Fotos del club
        </h2>
        <p className="text-sm text-muted-foreground">Las sube el dueño desde su panel y se ven en el link del club.</p>
      </div>

      {empty ? (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          Todavía no subió logo, banner ni fotos.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3">
            <Slot label="Logo">
              {logo ? (
                <ImageLink image={logo} alt={`Logo de ${clubName}`} className="aspect-square" />
              ) : (
                <Missing className="aspect-square">Sin logo</Missing>
              )}
            </Slot>
            <Slot label="Banner">
              {banner ? (
                <ImageLink image={banner} alt={`Banner de ${clubName}`} className="aspect-[3/1]" />
              ) : (
                <Missing className="aspect-[3/1]">Sin banner</Missing>
              )}
            </Slot>
          </div>

          <Slot label={`Fotos del complejo · ${photos.length}`}>
            {photos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin fotos del complejo.</p>
            ) : (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {photos.map((p, i) => (
                  <li key={p.id}>
                    <ImageLink
                      image={p}
                      alt={`Foto ${i + 1} de ${photos.length} de ${clubName}`}
                      className="aspect-square"
                    />
                  </li>
                ))}
              </ul>
            )}
          </Slot>
        </div>
      )}
    </section>
  );
}

function Slot({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}

function ImageLink({ image, alt, className }: { image: ClubImage; alt: string; className: string }) {
  return (
    <a
      href={image.url}
      target="_blank"
      rel="noopener noreferrer"
      title="Ver en tamaño completo"
      className={`block overflow-hidden rounded-lg border bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${className}`}
    >
      {/* Las imágenes ya vienen optimizadas por la API (WebP a su tamaño): no hace falta next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        className="size-full object-cover"
      />
      <span className="sr-only">(se abre en otra pestaña)</span>
    </a>
  );
}

function Missing({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <div
      className={`flex items-center justify-center rounded-lg border border-dashed p-1 text-center text-xs text-muted-foreground ${className}`}
    >
      {children}
    </div>
  );
}
