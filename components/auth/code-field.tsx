import { Field, control } from '@/components/common/field';
import { inputRule } from '@/lib/input-rules';

/**
 * El código de 6 números de la app (o uno de respaldo): teclado numérico y autocompletar del celular. Con `autoFocus`,
 * al llegar al paso el teclado se abre solo.
 */
export function CodeField({ backup, error, autoFocus }: { backup?: boolean; error?: string; autoFocus?: boolean }) {
  return (
    <Field
      label={backup ? 'Código de respaldo' : 'Código de la app'}
      hint={
        backup ? 'Uno de los 10 que guardaste. Cada uno sirve una sola vez.' : '6 números. Cambia cada 30 segundos.'
      }
      error={error}
    >
      {backup ? (
        <input
          name="code"
          autoFocus={autoFocus}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          {...inputRule('codigo-respaldo', 12)}
          className={control}
        />
      ) : (
        <input
          name="code"
          autoFocus={autoFocus}
          {...inputRule('codigo', 6)}
          autoComplete="one-time-code"
          className={`${control} font-mono tracking-[0.3em]`}
        />
      )}
    </Field>
  );
}

/** Lo escrito, sin espacios. Con la app: exactamente 6 números; de respaldo: 8 letras y números. */
export function readCode(form: HTMLFormElement, backup: boolean): { code: string; error?: string } {
  const code = String(new FormData(form).get('code') ?? '').replace(/\s/g, '');
  if (!code) return { code, error: 'Escribí el código.' };
  if (backup) {
    return code.replace(/-/g, '').length === 8
      ? { code }
      : { code, error: 'Los códigos de respaldo tienen 8 letras y números, como abcd-efgh.' };
  }
  if (/\D/.test(code)) return { code, error: 'Solo números, sin letras.' };
  if (code.length !== 6) return { code, error: 'Son 6 números.' };
  return { code };
}
