import path from 'node:path';
import { RuleTester } from 'eslint';
import { describe, expect, it } from 'vitest';
import { paqueteDe, patronDePaquetes, sinSalirDelPaquete } from './reglas-eslint';

// RuleTester arma sus propios describe/it: se le dan los de Vitest.
RuleTester.describe = describe;
RuleTester.it = it;

const enRaiz = (ruta: string) => path.join(import.meta.dirname, ruta);

describe('paqueteDe', () => {
  it('dice a qué paquete pertenece un archivo', () => {
    expect(paqueteDe(enRaiz('panel/src/api.ts'))).toBe('panel');
    expect(paqueteDe(enRaiz('compartido/src/dinero.ts'))).toBe('compartido');
  });

  it('no da paquete para archivos de la raíz o de fuera de los paquetes', () => {
    expect(paqueteDe(enRaiz('eslint.config.ts'))).toBeUndefined();
    expect(paqueteDe(enRaiz('docs/plan-v1.md'))).toBeUndefined();
  });
});

describe('patronDePaquetes', () => {
  const patron = new RegExp(patronDePaquetes(['api', 'sitio']));

  it('reconoce un import por nombre de paquete, con o sin ruta adentro', () => {
    expect(patron.test('api')).toBe(true);
    expect(patron.test('sitio/algo')).toBe(true);
  });

  it('no confunde archivos propios ni nombres parecidos con un paquete', () => {
    expect(patron.test('./api')).toBe(false);
    expect(patron.test('../sitio/x')).toBe(false);
    expect(patron.test('apis')).toBe(false);
    expect(patron.test('compartido/dinero')).toBe(false);
  });
});

new RuleTester().run('sin-salir-del-paquete', sinSalirDelPaquete, {
  valid: [
    { code: "import { a } from './api';", filename: enRaiz('panel/src/index.ts') },
    { code: "import { a } from '../api';", filename: enRaiz('panel/src/vistas/inicio.ts') },
    { code: "import { a } from '../sitio/x';", filename: enRaiz('panel/src/vistas/inicio.ts') },
    { code: "import { a } from 'compartido/dinero';", filename: enRaiz('api/src/index.ts') },
    { code: "import { a } from './paquetes';", filename: enRaiz('eslint.config.ts') },
  ],
  invalid: [
    {
      code: "import { a } from '../../compartido/src/dinero';",
      filename: enRaiz('api/src/index.ts'),
      errors: [{ messageId: 'sale' }],
    },
    {
      code: "export * from '../../sitio/src/x';",
      filename: enRaiz('panel/src/index.ts'),
      errors: [{ messageId: 'sale' }],
    },
    {
      code: "const m = import('../../paquetes');",
      filename: enRaiz('api/src/index.ts'),
      errors: [{ messageId: 'sale' }],
    },
  ],
});
