'use client';

import { useMutation } from '@tanstack/react-query';
import { Copy, KeyRound, MessageCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { control, Field, FormError } from '@/components/common/field';
import { Button, buttonVariants } from '@/components/ui/button';
import { formatDayTime } from '@/lib/format';
import { passwordLinkMessage, passwordLinkUrl, whatsappTo } from '@/lib/password-link';
import { adminClubsService } from '@/lib/services/admin.service';
import type { AdminClubDetail, AdminOwner } from '@/lib/types/admin';

const REASONS = ['Alta del club', 'Se olvidó la contraseña', 'Otro'] as const;
type Reason = (typeof REASONS)[number];

/**
 * Link de un solo uso para que el dueño elija su contraseña. Equivale a resetearla: pide motivo y queda en la auditoría.
 * WhatsApp se abre con un toque del equipo (el navegador bloquea abrirlo solo después de esperar a la API).
 */
export function PasswordLinkAction({ club, owner }: { club: AdminClubDetail; owner: AdminOwner }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Reason>(owner.hasPassword ? 'Se olvidó la contraseña' : 'Alta del club');
  const [other, setOther] = useState('');
  // Candado inmediato: `disabled` llega un render tarde y un doble toque generaba dos links (y anulaba uno).
  const sending = useRef(false);
  // Al cancelar, el foco vuelve al botón que abrió el formulario.
  const refocus = useRef(false);
  const create = useMutation({
    mutationFn: () => adminClubsService.passwordLink(club.id, owner.id, reason === 'Otro' ? other.trim() : reason),
    onSettled: () => {
      sending.current = false;
    },
  });
  const first = owner.name.trim().split(/\s+/)[0];
  const ready = reason !== 'Otro' || other.trim().length >= 3;

  if (create.data) {
    const expires = formatDayTime(create.data.expiresAt);
    const url = passwordLinkUrl(create.data.token);
    const text = passwordLinkMessage({ ownerName: owner.name, clubName: club.name, url, expires });
    const chat = whatsappTo(create.data.owner.phone, text);
    return (
      <div role="status" className="flex flex-col gap-3 rounded-lg bg-muted/50 p-3">
        <p className="text-sm">
          Link listo para {first}. Vence el {expires} y sirve una sola vez. Si generás otro, este deja de andar.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {chat && (
            <a href={chat} target="_blank" rel="noreferrer" className={buttonVariants({ className: 'h-11' })}>
              <MessageCircle aria-hidden /> Mandar por WhatsApp
            </a>
          )}
          <Button
            variant="outline"
            className="h-11"
            onClick={() =>
              navigator.clipboard
                .writeText(text)
                .then(() => toast.success('Mensaje con el link copiado'))
                .catch(() => toast.error('No se pudo copiar. Mandalo por WhatsApp.'))
            }
          >
            <Copy aria-hidden /> Copiar mensaje
          </Button>
        </div>
        {!chat && <p className="text-sm text-muted-foreground">{first} no tiene celular cargado: copiá el mensaje.</p>}
      </div>
    );
  }

  if (!open) {
    return (
      <Button
        ref={(el: HTMLButtonElement | null) => {
          if (el && refocus.current) {
            refocus.current = false;
            el.focus();
          }
        }}
        variant={owner.hasPassword ? 'outline' : 'default'}
        className="h-auto min-h-11 py-2 whitespace-normal"
        onClick={() => setOpen(true)}
      >
        <KeyRound aria-hidden />
        {owner.hasPassword ? 'Mandar link para cambiar la contraseña' : 'Mandar link de contraseña'}
      </Button>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-lg border p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready || sending.current) return;
        sending.current = true;
        create.mutate();
      }}
    >
      <Field label="Motivo">
        {/* autoFocus: el formulario lo abrió un toque del usuario, el foco sigue donde está mirando. */}
        <select autoFocus value={reason} onChange={(e) => setReason(e.target.value as Reason)} className={control}>
          {REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </Field>
      {reason === 'Otro' && (
        <Field label="Contanos el motivo">
          <input value={other} onChange={(e) => setOther(e.target.value)} maxLength={200} className={control} />
        </Field>
      )}
      {owner.hasPassword && (
        <p className="text-sm text-muted-foreground">
          Su contraseña actual sigue andando hasta que elija otra con el link.
        </p>
      )}
      <FormError error={create.error} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Button type="submit" className="h-auto min-h-11 py-2 whitespace-normal" disabled={!ready || create.isPending}>
          {create.isPending ? 'Generando…' : `Generar link para ${first}`}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          onClick={() => {
            refocus.current = true;
            setOpen(false);
          }}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
