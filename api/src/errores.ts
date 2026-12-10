/**
 * Forma única de los errores de la API (docs/standards.md §6): `codigo` es fijo para el código,
 * `mensaje` es el texto en español que el Panel puede mostrar tal cual.
 */
export interface RespuestaDeError {
  error: { codigo: string; mensaje: string };
}

export function respuestaDeError(codigo: string, mensaje: string): RespuestaDeError {
  return { error: { codigo, mensaje } };
}
