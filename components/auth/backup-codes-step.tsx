'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

/** Los códigos de respaldo se muestran una sola vez: hay que guardarlos antes de entrar. */
export function BackupCodesStep({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold">Guardá tus códigos de respaldo</h2>
        <p className="text-sm text-muted-foreground">
          Si perdés el celular, entrás con uno de estos. Cada uno sirve una sola vez y no los vas a ver de nuevo:
          guardalos en tu gestor de contraseñas o anotalos en un lugar seguro.
        </p>
      </div>
      <ul
        className="grid grid-cols-2 gap-2 rounded-lg border bg-muted p-3 font-mono text-base"
        aria-label="Códigos de respaldo"
      >
        {codes.map((c) => (
          <li key={c} className="select-all">
            {c}
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        className="h-11"
        onClick={() =>
          navigator.clipboard.writeText(codes.join('\n')).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        {copied ? 'Copiados' : 'Copiar los códigos'}
      </Button>
      <Button type="button" className="h-11" onClick={onDone}>
        Ya los guardé, entrar
      </Button>
    </div>
  );
}
