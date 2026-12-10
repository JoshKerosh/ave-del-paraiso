import { env } from 'cloudflare:workers';
import { crearApp } from './app';
import { crearRevisarBase } from './base';

// Punto de entrada del Worker: entrega a la app las dependencias reales.
export default crearApp({ revisarBase: crearRevisarBase(env.BASE) });
