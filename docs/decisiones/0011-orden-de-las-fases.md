# 0011 · Orden de las fases: primero local, el Panel antes que la página

Estado: Aceptada · 2026-12-09

Reemplaza a 0008 solo en el orden. Las rebanadas siguen: cada fase entrega algo que se le puede mostrar a Mar.

## Contexto

El ADR 0008 ordenaba las fases así: ver el catálogo, cargar piezas, vender, pedidos, contenido y producción. F1-T3 montaba la API en Cloudflare y Neon de una vez. Josh prefiere:

- dejar la base y la API funcionando en local antes de montar la nube;
- hacer el Panel antes que la página, porque sin piezas cargadas la página no tiene qué mostrar.

## Decisión

- Fase 1, en este orden: API local contra `ave_desarrollo` (F1-T3), CI sin despliegue (F1-T4), API en la nube con Cloudflare, Neon y despliegue desde `dev` (F1-T5, nueva) y prueba de los riesgos (F1-T6). La fase sigue terminando con la API en Cloudflare, como pide el ADR 0002.
- Fase 2 · Cargar piezas, antes de la fase 3 · Ver el catálogo. El esquema de inventario, las reglas de pieza y los datos de prueba quedan al inicio de la fase 2.
- Lo que el Panel necesitaba de la página pasa al Panel:
  - las variables CSS de la identidad visual y Playwright se preparan en F2-T7 (Panel base);
  - «Publicar limpia la caché» pasa a F3-T7;
  - «Ver en la página» pasa a F3-T5.
- Las tareas se renumeran:

| Antes | Ahora |
|---|---|
| F1-T3 · API en Cloudflare | F1-T3 · API local (solo la parte local) y F1-T5 · API en la nube |
| F1-T4 · CI y despliegue | F1-T4 · CI (el despliegue pasa a F1-T5) |
| F1-T5 · Prueba de los riesgos | F1-T6 |
| F2-T1 a F2-T3 | Sin cambio |
| F3-T1 a F3-T8 (cargar piezas) | F2-T4 a F2-T11 |
| F2-T4 a F2-T10 (ver el catálogo) | F3-T1 a F3-T7 |

Los ADRs anteriores que nombran F1-T5 (como el 0002) se refieren a la prueba de los riesgos, que ahora es F1-T6.

## Alternativas descartadas

- Mantener el orden del ADR 0008: Mar veía la página primero, pero con datos de prueba y no con sus piezas.
- Plan por capas (toda la base, después la nube, después el Panel, al final la página): es lo que el ADR 0008 dejó atrás. Mar no vería nada hasta tener el Panel completo, y los errores del modelo aparecerían tarde.

## Consecuencias

- Lo primero que Mar ve (fase 2) es el Panel con sus propias piezas, en el entorno de prueba.
- La nube se monta antes del Panel, así que los riesgos de F1-T6 (bloqueo con Hyperdrive y Argon2id en Workers) siguen resueltos antes de entrar (F2-T4) y de vender (fase 4).
- Hasta la fase 3, una pieza publicada no se puede ver en la página; el Panel muestra su estado.
