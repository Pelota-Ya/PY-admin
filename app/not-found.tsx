import Link from 'next/link';

/** Ruta que no existe (un link viejo o mal escrito). */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-3 p-6">
      <h1 className="text-2xl font-semibold">Esta página no existe</h1>
      <p className="text-muted-foreground">Puede ser un link viejo o mal escrito.</p>
      <Link href="/" className="inline-flex min-h-11 items-center font-medium underline">
        Ir al inicio
      </Link>
    </main>
  );
}
