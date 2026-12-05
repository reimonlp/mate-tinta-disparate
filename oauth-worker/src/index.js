/**
 * OAuth proxy compatible con el backend `github` de Decap CMS.
 *
 * Decap abre un popup en `${base_url}/auth` y espera, por postMessage,
 * `authorizing:github` y luego `authorization:github:success:{...}`.
 * GitHub no permite intercambiar el `client_secret` desde el navegador,
 * así que este Worker hace ese único intercambio.
 */

const EXPECTED_SITE_ID = 'mate-tinta-disparate';
const ALLOWED_SCOPES = new Set(['repo', 'public_repo']);
const STATE_COOKIE = 'decap_oauth_state';

function randomState() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function readCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

function text(message, status = 200) {
  return new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=UTF-8', 'Cache-Control': 'no-store' },
  });
}

function renderPostMessage(status, content) {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const safeMessage = JSON.stringify(message).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="es">
  <head><meta charset="utf-8"><title>Autorizando…</title></head>
  <body>
    <p>Volvé a la pestaña del administrador.</p>
    <script>
      const message = ${safeMessage};
      const receiveMessage = (event) => {
        if (event.source !== window.opener) return;
        window.opener.postMessage(message, event.origin);
        window.removeEventListener('message', receiveMessage, false);
      };
      window.addEventListener('message', receiveMessage, false);
      window.opener.postMessage('authorizing:github', '*');
    </script>
  </body>
</html>`;
}

function html(body, status = 200, setCookie) {
  const headers = { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': 'no-store' };
  if (setCookie) headers['Set-Cookie'] = setCookie;
  return new Response(body, { status, headers });
}

function handleAuth(url, env) {
  if (url.searchParams.get('provider') !== 'github') {
    return text('Unsupported provider', 400);
  }

  const siteId = url.searchParams.get('site_id');
  if (siteId && siteId !== EXPECTED_SITE_ID) {
    return text('Unknown site_id', 400);
  }

  const scope = url.searchParams.get('scope') || 'repo';
  if (!ALLOWED_SCOPES.has(scope)) {
    return text('Unsupported scope', 400);
  }

  const clientId = env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return text('GITHUB_CLIENT_ID is not configured', 500);
  }

  const state = randomState();
  const authorizeUrl = new URL('https://github.com/login/oauth/authorize');
  authorizeUrl.searchParams.set('client_id', clientId);
  authorizeUrl.searchParams.set('redirect_uri', `${url.origin}/callback`);
  authorizeUrl.searchParams.set('scope', scope);
  authorizeUrl.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizeUrl.toString(),
      'Set-Cookie': `${STATE_COOKIE}=${state}; HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=600`,
      'Cache-Control': 'no-store',
    },
  });
}

async function handleCallback(request, url, env) {
  const clearCookie = `${STATE_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=0`;

  const error = url.searchParams.get('error');
  if (error) {
    const message = url.searchParams.get('error_description') || error;
    return html(renderPostMessage('error', { message }), 401, clearCookie);
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const expectedState = readCookie(request, STATE_COOKIE);

  if (!code || !state || !expectedState || state !== expectedState) {
    return html(
      renderPostMessage('error', { message: 'Invalid OAuth state or missing code' }),
      400,
      clearCookie,
    );
  }

  const { GITHUB_CLIENT_ID: clientId, GITHUB_CLIENT_SECRET: clientSecret } = env;
  if (!clientId || !clientSecret) {
    return html(
      renderPostMessage('error', { message: 'OAuth credentials are not configured' }),
      500,
      clearCookie,
    );
  }

  try {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'user-agent': 'mate-tinta-disparate-cms-auth',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: `${url.origin}/callback`,
      }),
    });
    const data = await response.json();

    if (!response.ok || data.error || !data.access_token) {
      const message = data.error_description || data.error || 'Token exchange failed';
      return html(renderPostMessage('error', { message }), 401, clearCookie);
    }

    return html(
      renderPostMessage('success', { token: data.access_token, provider: 'github' }),
      200,
      clearCookie,
    );
  } catch (error) {
    return html(renderPostMessage('error', { message: error.message }), 500, clearCookie);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/auth') return handleAuth(url, env);
    if (url.pathname === '/callback') return handleCallback(request, url, env);

    return text('Mate Tinta Disparate CMS OAuth proxy. Use /auth.', 404);
  },
};
