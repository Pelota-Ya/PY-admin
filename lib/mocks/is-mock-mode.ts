/** Misma condición que api-client y middleware: mocks solo con la variable y fuera de producción. */
export const IS_MOCK_MODE = process.env.NEXT_PUBLIC_API_MOCKS === 'true' && process.env.NODE_ENV !== 'production';
