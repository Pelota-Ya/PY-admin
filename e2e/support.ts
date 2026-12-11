import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const STATE_FILE = resolve(__dirname, '.state.json');

/** Lo que crea `npm run seed:e2e` en la API: club, dueña y un superadmin sin 2FA configurado. */
export type E2EState = {
  club: { id: string; slug: string; name: string };
  owner: { email: string; password: string };
  admin: { email: string; password: string };
};
export const seed = (): E2EState => JSON.parse(readFileSync(STATE_FILE, 'utf8'));

/** Código de 6 números de la app de autenticación (TOTP, RFC 6238), como lo calcularía el celular. */
export function totpCode(secretBase32: string, step = Math.floor(Date.now() / 30_000)) {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of secretBase32.replace(/\s/g, '').toUpperCase()) {
    value = (value << 5) | abc.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const h = createHmac('sha1', Buffer.from(bytes)).update(counter).digest();
  const n = h.readUInt32BE(h[h.length - 1] & 0xf) & 0x7fffffff;
  return String(n % 1_000_000).padStart(6, '0');
}
