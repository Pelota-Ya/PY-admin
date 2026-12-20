/** "7/12": el lunes de la semana (YYYY-MM-DD), sin el año. */
export function weekDay(week: string) {
  const [, month, day] = week.split('-');
  return `${Number(day)}/${Number(month)}`;
}

/** "Semana del 7/12", o "Esta semana" para la actual. */
export const weekLabel = (week: string, isCurrent: boolean) =>
  isCurrent ? 'Esta semana' : `Semana del ${weekDay(week)}`;
