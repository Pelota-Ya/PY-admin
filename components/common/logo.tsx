import { cn } from '@/lib/utils';

/** El logo según el tema del sistema, como el resto del admin. Con <picture> se baja solo el que se ve. */
export function Logo({ className }: { className?: string }) {
  return (
    <picture className="contents">
      <source media="(prefers-color-scheme: dark)" srcSet="/brand/logo-oscuro.svg" width={906} height={209} />
      <img src="/brand/logo-claro.svg" alt="Pelota Ya" width={969} height={209} className={cn('w-auto', className)} />
    </picture>
  );
}
