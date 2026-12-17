exports.handler = async () => ({
  statusCode: 200,
  headers: {
    "Content-Type": "application/json",
    "Set-Cookie": "hr_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0",
    "Cache-Control": "no-store"
  },
  body: JSON.stringify({ok:true})
});
