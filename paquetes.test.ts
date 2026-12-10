import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAQUETES, PAQUETES_CON_VITEST, patronDePruebas } from './paquetes';

describe('lista de paquetes', () => {
  it('coincide con pnpm-workspace.yaml', () => {
    const espacio = readFileSync(new URL('./pnpm-workspace.yaml', import.meta.url), 'utf8');
    const enEspacio = [...espacio.matchAll(/^ {2}- (\S+)$/gm)].map(([, nombre]) => nombre);

    expect([...enEspacio].sort()).toEqual([...PAQUETES].sort());
  });
});

describe('paquetes con Vitest', () => {
  const pruebasDe = (paquete: (typeof PAQUETES)[number]) =>
    globSync(patronDePruebas(paquete), { cwd: import.meta.dirname });

  it.each(PAQUETES_CON_VITEST)('%s encuentra pruebas con su ruta', (paquete) => {
    expect(pruebasDe(paquete).length).toBeGreaterThan(0);
  });

  it('incluye a todos los paquetes que tienen pruebas', () => {
    const conPruebas = PAQUETES.filter((paquete) => pruebasDe(paquete).length > 0);

    expect([...PAQUETES_CON_VITEST].sort()).toEqual(conPruebas.sort());
  });
});
