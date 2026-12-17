HR GAMES - NETLIFY + DISCORD LOGIN + BOND MCP OAUTH
Version 1.1.0

IMPORTANTE
- Esta versión conserva el inicio de sesión de Discord que ya funcionaba.
- Añade conexión OAuth 2.1/PKCE con el MCP oficial de Bond.
- No usa API keys ni tokens de Discord dentro del HTML.
- Los tokens de Bond se guardan cifrados con AES-256-GCM en Netlify Blobs.
- Solo la cuenta indicada en BOND_OWNER_DISCORD_ID puede conectar y consultar Bond.
- Las recompensas reales SIGUEN DESACTIVADAS. No se suma ni se resta ninguna moneda.

VARIABLES PRIVADAS EN NETLIFY (Project configuration > Environment variables)
Conserva las cuatro variables de Discord que ya tienes:
DISCORD_CLIENT_ID
DISCORD_CLIENT_SECRET
DISCORD_REDIRECT_URI = https://hrg4mes.netlify.app/.netlify/functions/discord-callback
HR_SESSION_SECRET = el mismo secreto largo que ya usaba el login. NO lo cambies.

Agrega esta variable nueva:
BOND_OWNER_DISCORD_ID = tu ID numérico de usuario de Discord (el administrador que conectará Bond).

No publiques estos valores ni los pegues en el HTML. Pide ayuda a un adulto de confianza para configurar credenciales y permisos.

REDIRECT URI DE BOND
La función usa esta dirección fija:
https://hrg4mes.netlify.app/.netlify/functions/bond-callback
No hay que registrar una app en Discord para Bond. Bond registra HR Games como cliente OAuth público usando Dynamic Client Registration.

QUÉ PERMISOS SOLICITA
mcp, servers.read, servers.write
No solicita servers.destructive ni agent.

DESPLIEGUE
1. Sube el contenido de este ZIP a Netlify (reemplazando los archivos del proyecto actual).
2. Netlify instalará @netlify/blobs desde package.json al desplegar.
3. En Environment variables, agrega BOND_OWNER_DISCORD_ID y conserva las variables actuales.
4. Haz un nuevo deploy.
5. Inicia sesión en HR Games con la cuenta de Discord indicada en BOND_OWNER_DISCORD_ID.
6. Aparecerá el botón "Conectar Bond". Púlsalo y revisa los permisos que Bond muestra antes de aprobar.
7. Al volver a HR Games, el botón mostrará "Bond conectado" si la conexión funciona.

ENDPOINTS AÑADIDOS
/.netlify/functions/bond-connect
/.netlify/functions/bond-callback
/.netlify/functions/bond-status
/.netlify/functions/bond-disconnect

SEGURIDAD Y ESTADO
- OAuth Authorization Code + PKCE S256.
- Valida state y vincula el callback a la sesión Discord del administrador.
- Valida el issuer cuando Bond lo envía.
- Guarda refresh/access tokens cifrados en Netlify Blobs.
- Renueva access tokens y guarda el refresh token rotado.
- No se conecta a la economía ni modifica saldos todavía.
- rewards.js sigue devolviendo 501 deliberadamente.
- El siguiente paso, después de verificar la conexión, será comprobar el servidor HR y el acceso a increment_field, y diseñar límites anti-trampas/idempotencia antes de activar pagos.