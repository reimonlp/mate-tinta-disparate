# GitHub Pages: notas de deploy

Este archivo es la fuente única de los gotchas del deploy. No duplicar estos
comandos en README ni en skills.

## Habilitar el sitio

Si el sitio no existe, un `PUT` devuelve 404. Crearlo con:

```sh
gh api -X POST repos/reimonlp/mate-tinta-disparate/pages -f build_type=workflow
```

Con `build_type: workflow`, un archivo `CNAME` dentro del repo se ignora: la
configuración de Pages es la vigente.

## Dominio propio

```sh
gh api -X PUT repos/reimonlp/mate-tinta-disparate/pages -f cname=disparate.com.ar
```

Enviar `https_enforced` en la misma llamada falla con `The certificate does not
exist yet` (404). El certificado se emite recién cuando el DNS apunta a Pages.

En Cloudflare los registros van en modo **DNS only** (proxy apagado): con proxy
naranja GitHub no puede emitir el certificado. Verificar con
`https://dns.google/resolve?name=<dominio>&type=A`.

## Certificado y HTTPS

Estados de `https_certificate`: `null → new → authorization_created → approved`.
Si se estanca, quitar y volver a setear el `cname` reinicia la provisión.
Habilitar HTTPS solo cuando el estado sea `approved`:

```sh
gh api -X PUT repos/reimonlp/mate-tinta-disparate/pages -F https_enforced=true
```

Usar `-F` (booleano), no `-f`.

## Verificación

```sh
gh api repos/reimonlp/mate-tinta-disparate/pages --jq '{cname,https_enforced,https_certificate}'
curl -sSI https://disparate.com.ar/
```

## Cambio de `site`/`base`

Con dominio propio el sitio se sirve desde la raíz: sacar `base` de
`astro.config.mjs` y actualizar `site`, `public_folder` y las URLs del CMS.
`npm run build` incluye `check:build`, que valida que los assets referenciados
por el HTML generado existan en `dist`.
