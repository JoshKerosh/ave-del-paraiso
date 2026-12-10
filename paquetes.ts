/**
 * Lista única de paquetes del monorepo. La usan ESLint y Vitest; una prueba
 * comprueba que coincide con pnpm-workspace.yaml.
 */
export const PAQUETES = ['sitio', 'panel', 'api', 'compartido', 'pruebas'] as const;

export type Paquete = (typeof PAQUETES)[number];

/**
 * Paquetes con pruebas en Vitest. `sitio` y `panel` se suman con su primera prueba; `pruebas` usa Playwright.
 * Una prueba comprueba que cada uno encuentra pruebas y que ningún paquete con pruebas falta aquí:
 * así el CI no queda verde con 0 pruebas si una ruta se rompe.
 */
export const PAQUETES_CON_VITEST: readonly Paquete[] = ['api', 'compartido'];

/** Dónde busca Vitest las pruebas de un paquete. */
export function patronDePruebas(paquete: Paquete): string {
  return `${paquete}/src/**/*.test.ts`;
}

/**
 * Dirección de las dependencias (la D de SOLID): qué paquetes no puede importar cada uno.
 * Todos pueden usar compartido; compartido no usa a nadie; sitio y panel hablan con la API por HTTP.
 */
export const IMPORTS_PROHIBIDOS: Readonly<Record<Exclude<Paquete, 'pruebas'>, readonly Paquete[]>> =
  {
    compartido: ['api', 'panel', 'sitio', 'pruebas'],
    api: ['panel', 'sitio', 'pruebas'],
    panel: ['api', 'sitio', 'pruebas'],
    sitio: ['api', 'panel', 'pruebas'],
  };
