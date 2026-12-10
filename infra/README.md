# infra

Todo lo que corre fuera del código de la tienda: docker-compose (PostgreSQL local), respaldos y configuración de Cloudflare.

## PostgreSQL local

`docker-compose.yml` levanta PostgreSQL 18 con dos bases:

- `ave_desarrollo`: para probar a mano.
- `ave_pruebas`: la vacían las pruebas automáticas.

El puerto solo se abre en `127.0.0.1`, así que la base no se ve desde la red. El puerto es 5433, no el 5432 de siempre, para no chocar con el PostgreSQL de otros proyectos. Si 5433 también está ocupado, pon otro en `POSTGRES_PUERTO` (en `.env`) y úsalo en `DATABASE_URL` y `DATABASE_URL_PRUEBAS`.

### Primera vez

1. Copia `.env.example` como `.env` (en la raíz) y pon `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL` y `DATABASE_URL_PRUEBAS`.
2. Desde la raíz del repo, en PowerShell:

   ```
   wsl docker compose --env-file .env -f infra/docker-compose.yml up -d
   ```

3. Revisa que esté sana (`healthy`):

   ```
   wsl docker compose --env-file .env -f infra/docker-compose.yml ps
   ```

### Comandos útiles

- Apagar sin perder datos: `wsl docker compose --env-file .env -f infra/docker-compose.yml down`
- Borrar todo y empezar de cero (pierde los datos): agrega `-v` al comando anterior.
- Entrar a la base: `wsl docker compose --env-file .env -f infra/docker-compose.yml exec postgres psql -U <usuario> -d ave_desarrollo`
- Ver las bases: agrega `-c "SELECT datname FROM pg_database;"` al comando anterior. Desde PowerShell no uses `\l`: la barra se pierde al pasar a WSL.

`crear-bases.sql` solo corre cuando el volumen está vacío. Si cambias ese archivo, hay que borrar el volumen con `-v`.
