import bond from './lib/bond.cjs';
const {ISSUER,RESOURCE,REDIRECT_URI,sessionUser,isAdmin,readState,deleteState,saveCredentials}=bond;
export default async(request,context)=>{
 const q=Object.fromEntries(new URL(request.url).searchParams.entries());
 const event={headers:{cookie:request.headers.get('cookie')||''}};
 const user=sessionUser(event);
 if(q.error)return Response.redirect(new URL('/?bond=denied',request.url),302);
 if(!user||!isAdmin(user))return Response.redirect(new URL('/?bond=login-required',request.url),302);
 if(!q.code||!q.state)return new Response('Falta el código o state de Bond.',{status:400});
 if(q.iss!==ISSUER)return new Response('Falta el emisor OAuth esperado o no coincide.',{status:400});
 try{
  const pending=await readState(q.state);await deleteState(q.state);
  if(!pending||pending.userId!==String(user.id)||pending.exp<Date.now())return new Response('La autorización expiró o no corresponde a esta sesión. Vuelve a conectar Bond.',{status:400});
  const response=await fetch(`${ISSUER}/mcp/oauth/token`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json'},body:new URLSearchParams({grant_type:'authorization_code',code:q.code,redirect_uri:REDIRECT_URI,client_id:pending.clientId,code_verifier:pending.verifier,resource:RESOURCE})});
  const token=await response.json().catch(()=>({}));
  if(!response.ok||!token.access_token||!token.refresh_token)return new Response('Bond no entregó los tokens de conexión. Revisa la autorización e inténtalo de nuevo.',{status:502});
  await saveCredentials(user.id,{client_id:pending.clientId,access_token:token.access_token,refresh_token:token.refresh_token,expires_at:Date.now()+Number(token.expires_in||3600)*1000,scope:token.scope||'mcp servers.read servers.write',connected_at:Date.now()});
  return Response.redirect(new URL('/?bond=connected',request.url),302);
 }catch(error){return new Response('No se pudo completar la conexión con Bond: '+String(error.message||error),{status:502});}
};