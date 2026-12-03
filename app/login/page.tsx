'use client';

import { useMutation } from '@tanstack/react-query';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { safeNext } from '@/lib/safe-next';
import { adminAuthService } from '@/lib/services/admin.service';

/** Login del equipo. Falta el segundo factor, obligatorio antes de publicar el admin (PENDIENTES.md). */
export default function LoginPage() {
  const login = useMutation({
    mutationFn: (f: FormData) => adminAuthService.login(String(f.get('email')), String(f.get('password'))),
    // Navegación completa: no queda nada en memoria de una sesión anterior.
    onSuccess: () => {
      const next = new URLSearchParams(window.location.search).get('next');
      window.location.assign(safeNext(next, window.location.origin));
    },
  });
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <form
        className="flex w-full max-w-sm flex-col gap-4"
        method="post"
        onSubmit={(e) => {
          e.preventDefault();
          login.mutate(new FormData(e.currentTarget));
        }}
      >
        <div>
          <h1 className="text-2xl font-semibold">Cancha Ya · Admin</h1>
          <p className="text-sm text-muted-foreground">Acceso solo para el equipo.</p>
        </div>
        <Field label="Email">
          <input name="email" type="email" autoComplete="username" required className={control} />
        </Field>
        <Field label="Contraseña">
          <input name="password" type="password" autoComplete="current-password" required className={control} />
        </Field>
        <FormError error={login.error} />
        <Button type="submit" className="h-11" disabled={login.isPending || login.isSuccess}>
          {login.isPending || login.isSuccess ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </main>
  );
}
