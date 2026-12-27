import type { UseFormReturn } from 'react-hook-form';
import { control, Field } from '@/components/common/field';
import { type ClubForm, type ClubValues, MAX } from '@/lib/schemas/club';
import { PROVINCES } from '@/lib/provinces';
import { cn } from '@/lib/utils';
import { inputRule } from '@/lib/input-rules';

export function ClubFields({
  form,
  onNameChange,
  slugHint,
}: {
  form: UseFormReturn<ClubForm, unknown, ClubValues>;
  onNameChange?: (name: string) => void;
  slugHint: string;
}) {
  const { register, formState } = form;
  const errors = formState.errors;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Nombre del club" error={errors.name?.message}>
        <input
          {...register('name', { onChange: (e) => onNameChange?.(e.target.value) })}
          autoComplete="off"
          maxLength={MAX.name}
          className={control}
        />
      </Field>
      <Field label="Link: pelotaya.com.ar/…" hint={slugHint} error={errors.slug?.message}>
        <input
          {...register('slug')}
          {...inputRule('slug', 60)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={60}
          className={control}
        />
      </Field>
      <Field label="Dirección" error={errors.address?.message}>
        <input {...register('address')} autoComplete="off" maxLength={MAX.address} className={control} />
      </Field>
      <Field label="Localidad" error={errors.city?.message}>
        <input {...register('city')} autoComplete="off" maxLength={MAX.city} className={control} />
      </Field>
      <Field label="Provincia" hint="Los jugadores filtran los clubes por provincia." error={errors.province?.message}>
        <select {...register('province')} className={control}>
          <option value="" disabled>
            Elegí la provincia
          </option>
          {Object.entries(PROVINCES).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="WhatsApp del club (opcional)" hint="Lo ven los jugadores." error={errors.phone?.message}>
        <input
          {...register('phone')}
          type="tel"
          {...inputRule('telefono', 20)}
          autoComplete="off"
          placeholder="11 2345-6789"
          className={control}
        />
      </Field>
      <Field label="Cancelación online: horas antes del turno" error={errors.cancellationHours?.message}>
        <input {...register('cancellationHours')} {...inputRule('entero', 2)} className={control} />
      </Field>
      <Field
        label="Notas internas (opcional)"
        hint="Solo las ve el equipo: acuerdos, cómo toman turnos hoy, próximos pasos."
        error={errors.notes?.message}
        className="md:col-span-2"
      >
        <textarea {...register('notes')} rows={3} maxLength={2000} className={cn(control, 'h-auto py-2')} />
      </Field>
    </div>
  );
}
