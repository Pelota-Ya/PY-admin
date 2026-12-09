/** Sin variable de entorno se usa el dominio de producción: es solo para armar el link, no un secreto. */
export const PANEL_URL = process.env.NEXT_PUBLIC_PANEL_URL ?? 'https://panel.pelotaya.com.ar';

/** La pantalla del panel donde el dueño elige su contraseña. */
export const passwordLinkUrl = (token: string, base = PANEL_URL) => `${base.replace(/\/+$/, '')}/clave/${token}`;

/** El link va solo en su renglón: así WhatsApp lo reconoce entero. `expires`: el vencimiento que dio la API. */
export const passwordLinkMessage = ({
  ownerName,
  clubName,
  url,
  expires,
}: {
  ownerName: string;
  clubName: string;
  url: string;
  expires: string;
}) =>
  `Hola ${ownerName.trim().split(/\s+/)[0]}, este es tu link para elegir la contraseña del panel de ${clubName} en Pelota Ya:\n` +
  `${url}\n` +
  `Vence el ${expires} y sirve una sola vez. No se lo pases a nadie.`;

/** Chat con el dueño con el mensaje escrito; sin celular, null (queda copiar el link). */
export const whatsappTo = (phone: string | null, text: string) =>
  phone ? `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : null;
