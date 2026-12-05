# Coding standards

## Deploy configuration changes

When a diff changes `astro.config.mjs` (`site`, `base`) or `public/admin/config.yml`,
verify that generated asset URLs resolve under the configured deployment path.
Run `npm run check:build` and confirm it passes. Flag hardcoded absolute paths
that bypass `import.meta.env.BASE_URL`.
