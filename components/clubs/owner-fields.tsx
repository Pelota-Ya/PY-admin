import type { UseFormReturn } from 'react-hook-form';
import { control, Field } from '@/components/common/field';
import { MAX, type OwnerForm } from '@/lib/schemas/club';

/** Datos del dueño. Los usa el alta del club y "Agregar dueño". */
export function OwnerFields({ form }: { form: UseFormReturn<OwnerForm> }) {
  const { register, formState } = form;
  const errors = formState.errors;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Nombre y apellido" error={errors.ownerName?.message}>
        <input {...register('ownerName')} autoComplete="off" maxLength={MAX.owner} className={control} />
      </Field>
      <Field label="Celular (opcional)" error={errors.ownerPhone?.message}>
        <input {...register('ownerPhone')} type="tel" maxLength={30} autoComplete="off" className={control} />
      </Field>
      <Field label="Email" hint="Con este email entra a su panel." error={errors.ownerEmail?.message}>
        <input {...register('ownerEmail')} type="email" autoComplete="off" autoCapitalize="none" className={control} />
      </Field>
      <Field
        label="Contraseña"
        hint="Pasale el celular para que la escriba: 8 caracteres o más. Si ya tiene usuario, dejala vacía."
        error={errors.ownerPassword?.message}
      >
        <input {...register('ownerPassword')} type="password" autoComplete="new-password" className={control} />
      </Field>
    </div>
  );
}
