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

/**
 * Qué responder cuando Hono o un middleware cortan la petición con un código HTTP
 * (por ejemplo, el 403 de la protección CSRF). Los códigos siguen docs/standards.md §6.
 */
const ERRORES_POR_ESTADO: Readonly<Record<number, RespuestaDeError>> = {
  400: respuestaDeError('datos_invalidos', 'Los datos enviados no son válidos.'),
  401: respuestaDeError('sin_sesion', 'Hay que entrar de nuevo.'),
  403: respuestaDeError('sin_permiso', 'No hay permiso para hacer esto.'),
  404: respuestaDeError('no_existe', 'Esa dirección no existe.'),
  409: respuestaDeError('choque', 'Otro cambio llegó primero.'),
  413: respuestaDeError('demasiado_grande', 'Lo enviado es demasiado grande.'),
};

const ERROR_SIN_TABLA = respuestaDeError('no_se_pudo', 'No se pudo completar la petición.');

export function respuestaPorEstado(estado: number): RespuestaDeError {
  return ERRORES_POR_ESTADO[estado] ?? ERROR_SIN_TABLA;
}
