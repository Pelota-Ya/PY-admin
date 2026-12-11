import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, type UseFormReturn, useWatch } from 'react-hook-form';
import { control, Field } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { type CourtForm, type CourtValues, EMPTY_BLOCK, lastSlotEnd, WEEK } from '@/lib/schemas/court';
import { cn } from '@/lib/utils';
import { inputRule } from '@/lib/input-rules';

/** Horarios y precios como los dicta el club: "todos los días de 9 a 18, $30.000; de 18 a 1, $38.000". */
export function ScheduleFields({ form }: { form: UseFormReturn<CourtForm, unknown, CourtValues> }) {
  const { register, formState, getValues } = form;
  const blocks = useFieldArray({ control: form.control, name: 'schedule' });
  const errors = formState.errors.schedule;
  const [schedule, slotMinutes] = useWatch({ control: form.control, name: ['schedule', 'slotMinutes'] });
  const lastEnds = schedule.map((b) => lastSlotEnd(b.from, b.to, slotMinutes));

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-medium">Horarios y precios</legend>
      {blocks.fields.map((f, i) => (
        <div key={f.id} className="flex flex-col gap-3 rounded-lg border p-3">
          <Controller
            control={form.control}
            name={`schedule.${i}.days`}
            render={({ field }) => (
              <div className="grid grid-cols-7 gap-1" role="group" aria-label="Días">
                {WEEK.map(({ day, label }) => {
                  const on = field.value.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={on}
                      onClick={() => field.onChange(on ? field.value.filter((d) => d !== day) : [...field.value, day])}
                      className={cn(
                        'h-11 rounded-lg border text-sm font-medium',
                        on ? 'border-foreground bg-foreground text-background' : 'text-muted-foreground',
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          />
          {errors?.[i]?.days && (
            <p role="alert" className="text-sm text-destructive">
              {errors[i].days.message}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Field label="Desde" error={errors?.[i]?.from?.message}>
              <input {...register(`schedule.${i}.from`)} type="time" className={control} />
            </Field>
            <Field label="Hasta" error={errors?.[i]?.to?.message}>
              <input {...register(`schedule.${i}.to`)} type="time" className={control} />
            </Field>
            <Field label="Precio del turno" className="col-span-2 md:col-span-1" error={errors?.[i]?.price?.message}>
              <input
                {...register(`schedule.${i}.price`)}
                {...inputRule('precio', 15)}
                placeholder="$ 30.000"
                className={control}
              />
            </Field>
          </div>
          {lastEnds[i] && (
            <p className="text-sm text-muted-foreground">
              {/* plural-ok: los turnos duran 30 minutos o más */}
              Con turnos de {slotMinutes} minutos, el último termina a las {lastEnds[i]}.
            </p>
          )}
          {blocks.fields.length > 1 && (
            <Button type="button" variant="ghost" className="h-11 self-start" onClick={() => blocks.remove(i)}>
              <Trash2 aria-hidden /> Quitar este horario
            </Button>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        className="h-11"
        // Lo más común es que el horario nuevo siga donde termina el anterior (la tarde, y después la noche más cara).
        onClick={() => {
          const last = getValues('schedule').at(-1);
          blocks.append({ ...EMPTY_BLOCK, days: last?.days ?? EMPTY_BLOCK.days, from: last?.to ?? EMPTY_BLOCK.from });
        }}
      >
        <Plus aria-hidden /> Agregar otro horario o precio
      </Button>
    </fieldset>
  );
}
