import crypto from 'node:crypto';
import bond from './lib/bond.cjs';
const {ISSUER,RESOURCE,REDIRECT_URI,sessionUser,isAdmin,saveState}=bond;
export default async(request,context)=>{
 const event={headers:{cookie:request.headers.get('cookie')||''}};
 const user=sessionUser(event);
 if(!user)return Response.redirect(new URL('/?bond=login-required',request.url),302);
 if(!isAdmin(user))return new Response('Esta cuenta no está autorizada para conectar Bond.',{status:403});
 if(!process.env.HR_SESSION_SECRET)return new Response('Falta HR_SESSION_SECRET en Netlify.',{status:500});
 try{
  const registration=await fetch(`${ISSUER}/mcp/oauth/register`,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({client_name:'HR Games',redirect_uris:[REDIRECT_URI],grant_types:['authorization_code','refresh_token'],response_types:['code'],token_endpoint_auth_method:'none',scope:'mcp servers.read servers.write'})});
  const client=await registration.json().catch(()=>({}));
  if(!registration.ok||!client.client_id)return new Response('Bond no pudo registrar HR Games como cliente OAuth. '+JSON.stringify(client).slice(0,500),{status:502});
  const state=crypto.randomBytes(32).toString('base64url'),verifier=crypto.randomBytes(32).toString('base64url');
  const challenge=crypto.createHash('sha256').update(verifier).digest('base64url');
  await saveState(state,{userId:String(user.id),verifier,clientId:client.client_id,exp:Date.now()+10*60*1000});
  const url=new URL(`${ISSUER}/mcp/oauth/authorize`);
  url.search=new URLSearchParams({response_type:'code',client_id:client.client_id,redirect_uri:REDIRECT_URI,code_challenge:challenge,code_challenge_method:'S256',state,resource:RESOURCE,scope:'mcp servers.read servers.write'}).toString();
  return Response.redirect(url.toString(),302);
 }catch(error){return new Response('No se pudo iniciar la conexión con Bond: '+String(error.message||error),{status:502});}
};