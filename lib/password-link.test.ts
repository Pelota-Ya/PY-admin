import { describe, expect, it } from 'vitest';
import { passwordLinkMessage, passwordLinkUrl, whatsappTo } from './password-link';

const TOKEN = 'JOM7A3nT6GWZFj0tSOLXwNU4U1R8oX8ogKbXXToM6NU';

describe('passwordLinkUrl', () => {
  it('apunta a la pantalla del panel, sin barra doble', () => {
    expect(passwordLinkUrl(TOKEN, 'https://panel.pelotaya.com.ar/')).toBe(
      `https://panel.pelotaya.com.ar/clave/${TOKEN}`,
    );
  });
});

describe('passwordLinkMessage', () => {
  it('saluda por el nombre, dice de qué club es y avisa que vence', () => {
    const text = passwordLinkMessage({
      ownerName: 'Ramiro Pérez',
      clubName: 'Club Los Aromos',
      url: 'https://x/clave/t',
      expires: 'sáb 12/12 · 14:16',
    });
    expect(text).toBe(
      'Hola Ramiro, este es tu link para elegir la contraseña del panel de Club Los Aromos en Pelota Ya:\n' +
        'https://x/clave/t\n' +
        'Vence el sáb 12/12 · 14:16 y sirve una sola vez. No se lo pases a nadie.',
    );
  });
});

describe('whatsappTo', () => {
  it('abre el chat con el celular del dueño y el mensaje escrito', () => {
    expect(whatsappTo('+5492926400000', 'Hola\nlink')).toBe('https://wa.me/5492926400000?text=Hola%0Alink');
  });

  it('sin celular no hay link de WhatsApp: queda copiar', () => {
    expect(whatsappTo(null, 'Hola')).toBeNull();
  });
});
