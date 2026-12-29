import { formatPesos, parseAmount } from '@/lib/billing';
import { plural, SPORT_LABEL } from '@/lib/format';
import type { FeeQuote, QuoteGroup, Sport } from '@/lib/types/admin';

/** Tope de la API por deporte. */
export const MAX_COURTS = 30;

/** Un renglón de la calculadora. `price` es lo que se escribió, todavía sin validar. */
export interface SportRow {
  sportCode: Sport;
  count: number;
  price: string;
}

/** Los renglones listos para la API, o qué falta completar. Con un precio sin poner no se calcula: daría una cuota de menos. */
export function readRows(rows: SportRow[]): QuoteGroup[] | string {
  const used = rows.filter((r) => r.count > 0);
  if (used.length === 0) return 'Agregá al menos una cancha.';
  const groups: QuoteGroup[] = [];
  for (const { sportCode, count, price } of used) {
    const topPrice = parseAmount(price);
    if (typeof topPrice === 'string') return `Poné el precio del turno más caro de ${sportName(sportCode)}.`;
    groups.push({ sportCode, count, topPrice });
  }
  return groups;
}

const sportName = (code: Sport) => (code === 'otro' ? 'otro deporte' : SPORT_LABEL[code].toLowerCase());

const topPriceOf = (groups: QuoteGroup[]) => Math.max(...groups.map((g) => g.topPrice));

/** "3 turnos de $ 38.000": cuántos de sus turnos más caros pagan la cuota de un mes. */
export function turnsToPay(groups: QuoteGroup[], quote: FeeQuote): string {
  const top = topPriceOf(groups);
  return `${plural(Math.ceil(quote.monthly / top), 'turno', 'turnos')} de ${formatPesos(top)}`;
}

export interface MessageOptions {
  clubName: string;
  prepaid: boolean;
  explain: boolean;
  trial: boolean;
}

/** El mensaje de WhatsApp para el club. Los asteriscos son la negrita de WhatsApp. */
export function quoteMessage(groups: QuoteGroup[], quote: FeeQuote, options: MessageOptions): string {
  const club = options.clubName.trim();
  const courts = plural(quote.activeCourts, 'cancha', 'canchas');
  const parts = groups.map((g) => `${g.count} de ${sportName(g.sportCode)}`);
  const mix =
    parts.length === 1
      ? `${courts} de ${sportName(groups[0].sportCode)}`
      : `${courts} (${parts.slice(0, -1).join(', ')} y ${parts.at(-1)})`;
  return [
    `¡Hola! Te paso lo que sale Pelota Ya${club && ` para ${club}`}:`,
    `*${formatPesos(quote.monthly)} por mes* con ${mix}.`,
    options.prepaid &&
      `Si pagás por adelantado:\n• 6 meses: ${formatPesos(quote.semester)}\n• 1 año: ${formatPesos(quote.annual)} (pagás 10 meses y usás 12)`,
    options.explain &&
      'La cuenta sale del turno más caro de cada cancha, de la más cara a la más barata: la primera paga el 100%, la segunda el 60%, la tercera el 40% y las demás el 20%.',
    `Con ${turnsToPay(groups, quote)} al mes ya está paga.`,
    options.trial && 'Antes de pagar, la probás gratis.',
  ]
    .filter(Boolean)
    .join('\n\n');
}
