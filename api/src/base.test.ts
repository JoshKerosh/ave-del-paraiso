import { describe, expect, it } from 'vitest';
import { conTiempoMaximo } from './base';

describe('conTiempoMaximo', () => {
  it('devuelve el resultado cuando la promesa termina a tiempo', async () => {
    await expect(conTiempoMaximo(Promise.resolve('ok'), 1000)).resolves.toBe('ok');
  });

  it('falla cuando la promesa no termina a tiempo, como una base que no contesta', async () => {
    const queNuncaTermina = new Promise<never>(() => undefined);

    await expect(conTiempoMaximo(queNuncaTermina, 20)).rejects.toThrow('No terminó en 20 ms');
  });

  it('deja pasar el error de la promesa cuando falla antes del tiempo', async () => {
    const queFalla = Promise.reject(new Error('sin conexión'));

    await expect(conTiempoMaximo(queFalla, 1000)).rejects.toThrow('sin conexión');
  });
});
