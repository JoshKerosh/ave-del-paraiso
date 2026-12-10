import { existsSync } from 'node:fs';
import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig, type TestProjectInlineConfiguration } from 'vitest/config';
import { PAQUETES_CON_VITEST, type Paquete } from './paquetes';

/** La única base que pueden tocar las pruebas (docs/standards.md §5). */
const BASE_DE_PRUEBAS = 'ave_pruebas';

/**
 * Lee DATABASE_URL_PRUEBAS (de .env en la máquina de Josh; del entorno en CI) y se niega a
 * seguir si no apunta a ave_pruebas: así una prueba nunca borra datos de ave_desarrollo.
 */
function urlDeLaBaseDePruebas(): string {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const url = process.env.DATABASE_URL_PRUEBAS;
  if (!url) throw new Error('Falta DATABASE_URL_PRUEBAS en .env (ver .env.example).');
  if (new URL(url).pathname !== `/${BASE_DE_PRUEBAS}`) {
    throw new Error(`DATABASE_URL_PRUEBAS debe apuntar a la base ${BASE_DE_PRUEBAS}.`);
  }
  return url;
}

function proyecto(paquete: Paquete): TestProjectInlineConfiguration {
  const base = { test: { name: paquete, include: [`${paquete}/src/**/*.test.ts`] } };
  if (paquete !== 'api') return base;
  // La API se prueba dentro de workerd, el mismo motor de Cloudflare. Hyperdrive toma la base de esta
  // variable (la misma que usa `wrangler dev`); aquí se pisa para que apunte a ave_pruebas.
  process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_BASE = urlDeLaBaseDePruebas();
  return {
    ...base,
    plugins: [cloudflareTest({ wrangler: { configPath: './api/wrangler.jsonc' } })],
  };
}

// Un proyecto por paquete, cada uno con su entorno. El proyecto "raiz" prueba la configuración del monorepo.
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'raiz', include: ['*.test.ts'] } },
      ...PAQUETES_CON_VITEST.map(proyecto),
    ],
    passWithNoTests: true,
  },
});
