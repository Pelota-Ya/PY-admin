'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/**
 * Login del equipo. La sesión la crea cancha-ya-api (POST /admin/auth/login) con cookie httpOnly
 * y segundo factor obligatorio. Al conectarlo: authService en lib/services y, después del login,
 * redirigir a `next` SOLO si es una ruta interna (empieza con "/" y no con "//").
 */
export default function LoginPage() {
  const [notice, setNotice] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form
        className="flex w-full max-w-sm flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setNotice(true);
        }}
      >
        <div>
          <h1 className="text-2xl font-semibold">Cancha Ya · Admin</h1>
          <p className="text-sm text-muted-foreground">Acceso solo para el equipo.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="username" required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="otp">Código de la app de autenticación</Label>
          <Input
            id="otp"
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            title="6 números"
            required
          />
        </div>
        <Button type="submit">Entrar</Button>
        {notice && (
          <p role="status" className="text-sm text-muted-foreground">
            El login todavía no está conectado: falta el endpoint en la API. Para ver las pantallas, usá
            NEXT_PUBLIC_API_MOCKS=true en desarrollo.
          </p>
        )}
      </form>
    </main>
  );
}
