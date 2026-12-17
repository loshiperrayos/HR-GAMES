import bond from './lib/bond.cjs';
const { sessionUser, isAdmin, deleteCredentials } = bond;
function json(data, status=200) { return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }); }
export default async (request, context) => {
  if (request.method !== 'POST') return json({ ok: false, message: 'Usa POST.' }, 405);
  const event = { headers: { cookie: request.headers.get('cookie') || '' } };
  const user = sessionUser(event);
  if (!user) return json({ ok: false }, 401);
  if (!isAdmin(user)) return json({ ok: false }, 403);
  await deleteCredentials(user.id);
  return json({ ok: true, connected: false, realRewardsEnabled: false });
};
