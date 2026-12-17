import { describe, expect, it } from 'vitest';
import { deviceFrom, funnelQuery, pathStepLabel, percent, periodFrom, share } from './funnel';

describe('embudo', () => {
  it('muestra el porcentaje con las cantidades', () => {
    expect(share(4, 10)).toBe('40% (4 de 10)');
    expect(share(0, 0)).toBe('0% (0 de 0)');
    expect(share(1234, 12345)).toBe('10% (1.234 de 12.345)');
  });

  it('no dice 0% ni 100% si no es exacto', () => {
    expect(percent(1, 1000)).toBe(1);
    expect(percent(999, 1000)).toBe(99);
    expect(percent(0, 1000)).toBe(0);
    expect(percent(1000, 1000)).toBe(100);
  });

  it('ignora filtros inválidos de la URL', () => {
    expect(periodFrom('cualquiera')).toBe('last_4_weeks');
    expect(periodFrom('last_month')).toBe('last_month');
    expect(deviceFrom('heladera')).toBeUndefined();
  });

  it('la URL lleva solo los filtros cambiados', () => {
    expect(funnelQuery('last_4_weeks')).toBe('');
    expect(funnelQuery('this_month', 'mobile')).toBe('?periodo=this_month&dispositivo=mobile');
  });

  it('cuenta el recorrido en palabras', () => {
    expect(pathStepLabel({ name: 'day_changed', detail: null, repeated: true })).toBe('Cambió de día (varias veces)');
    expect(pathStepLabel({ name: 'confirm_error', detail: 'bad_phone', repeated: false })).toBe(
      'No pudo: celular mal escrito',
    );
  });
});
