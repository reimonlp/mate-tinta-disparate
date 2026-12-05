# Proxy OAuth para Decap CMS

Decap CMS con el backend `github` necesita un servidor para intercambiar el
código de autorización por un token: el `client_secret` no puede viajar en el
navegador. Este Worker de Cloudflare hace **solo** ese intercambio. No sirve
contenido ni accede al repo: las peticiones a la API de GitHub las hace el CMS
directamente con el token del usuario.

## 1. Desplegar el Worker

```sh
npx wrangler login
cd oauth-worker
npx wrangler deploy
```

Anotá la URL que imprime `wrangler` (por ejemplo
`https://mate-tinta-disparate-cms-auth.tu-cuenta.workers.dev`).

## 2. Crear la OAuth App en GitHub

En https://github.com/settings/developers → **New OAuth App**:

- **Application name:** `Mate Tinta Disparate CMS`
- **Homepage URL:** `https://reimonlp.github.io/mate-tinta-disparate/`
- **Authorization callback URL:** `https://<URL-DEL-WORKER>/callback`

GitHub devuelve un *Client ID* y un *Client secret*. Solo el usuario con
acceso de push al repo `reimonlp/mate-tinta-disparate` podrá iniciar sesión.

## 3. Cargar los secrets

```sh
cd oauth-worker
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
```

## 4. Apuntar el CMS al Worker

Reemplazá `base_url` en `public/admin/config.yml` por la URL del Worker y
hacé push a `main`. El CMS queda en:

https://reimonlp.github.io/mate-tinta-disparate/admin/
