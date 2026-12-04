/** Extrae el token de una cabecera `Authorization: Bearer <token>`. */
export const bearer = (header: string | string[] | undefined): string | undefined => {
  const value = Array.isArray(header) ? header[0] : header;
  return /^Bearer\s+(.+)$/i.exec(value ?? '')?.[1];
};
