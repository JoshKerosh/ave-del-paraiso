/**
 * Reglas de ESLint propias del monorepo: cuidan la dirección de las dependencias entre paquetes
 * (docs/standards.md §1). Las usa eslint.config.ts y las prueba reglas-eslint.test.ts.
 */
import path from 'node:path';
import type { Rule } from 'eslint';
import { PAQUETES, type Paquete } from './paquetes';

const RAIZ = import.meta.dirname;

/** Paquete al que pertenece un archivo o una ruta, o `undefined` si está fuera de los paquetes. */
export function paqueteDe(ruta: string): Paquete | undefined {
  const relativa = path.relative(RAIZ, ruta);
  const [primerSegmento] = relativa.split(path.sep);
  return PAQUETES.find((paquete) => paquete === primerSegmento);
}

/**
 * Patrón para no-restricted-imports: un import por nombre de alguno de esos paquetes
 * (`api`, `api/algo`). Solo mira el inicio, así `./api` (un archivo propio) no choca con el paquete `api`.
 */
export function patronDePaquetes(paquetes: readonly Paquete[]): string {
  return `^(${paquetes.join('|')})(/|$)`;
}

/**
 * Un import relativo (`../…`) no puede salir de su paquete: entrar a otro con rutas se salta sus
 * `exports`. Resuelve la ruta de verdad, así `../api` dentro del Panel (un archivo propio) es válido.
 */
export const sinSalirDelPaquete: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      sale: 'Este import sale del paquete {{origen}}. Otro paquete se importa por su nombre (por ejemplo, "compartido/dinero"), no con rutas.',
    },
  },
  create(context) {
    const origen = paqueteDe(context.filename);
    if (origen === undefined) return {};

    /** `fuente` es el texto del import; en `import(variable)` no es texto y no se revisa. */
    function revisar(nodo: Rule.Node, fuente: unknown): void {
      if (typeof fuente !== 'object' || fuente === null || !('value' in fuente)) return;
      const ruta = fuente.value;
      if (typeof ruta !== 'string' || !ruta.startsWith('.')) return;
      const destino = path.resolve(path.dirname(context.filename), ruta);
      if (paqueteDe(destino) === origen) return;
      context.report({ node: nodo, messageId: 'sale', data: { origen } });
    }

    return {
      ImportDeclaration: (nodo) => {
        revisar(nodo, nodo.source);
      },
      ExportNamedDeclaration: (nodo) => {
        revisar(nodo, nodo.source);
      },
      ExportAllDeclaration: (nodo) => {
        revisar(nodo, nodo.source);
      },
      ImportExpression: (nodo) => {
        revisar(nodo, nodo.source);
      },
    };
  },
};
