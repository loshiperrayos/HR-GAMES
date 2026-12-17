const crypto = require("crypto");
function sign(value, secret) { return crypto.createHmac("sha256", secret).update(value).digest("base64url"); }
function safeEqual(a,b) { const x=Buffer.from(a||""),y=Buffer.from(b||""); return x.length===y.length&&crypto.timingSafeEqual(x,y); }
exports.handler=async(event)=>{
 const q=event.queryStringParameters||{};
 const {DISCORD_CLIENT_ID,DISCORD_CLIENT_SECRET,DISCORD_REDIRECT_URI,HR_SESSION_SECRET}=process.env;
 if(!q.code||!q.state)return{statusCode:400,body:"Falta el código o state de Discord."};
 if(!DISCORD_CLIENT_ID||!DISCORD_CLIENT_SECRET||!DISCORD_REDIRECT_URI||!HR_SESSION_SECRET)return{statusCode:500,body:"Faltan variables privadas de Discord o HR_SESSION_SECRET en Netlify."};
 const parts=q.state.split(".");if(parts.length!==2)return{statusCode:400,body:"OAuth state inválido. Vuelve a iniciar sesión."};
 const [payload,signature]=parts;if(!safeEqual(signature,sign(payload,HR_SESSION_SECRET)))return{statusCode:400,body:"OAuth state inválido. Vuelve a iniciar sesión."};
 let stateData;try{stateData=JSON.parse(Buffer.from(payload,"base64url").toString("utf8"));}catch{return{statusCode:400,body:"OAuth state inválido. Vuelve a iniciar sesión."};}
 if(!stateData.exp||stateData.exp<Math.floor(Date.now()/1000)||!stateData.nonce)return{statusCode:400,body:"La solicitud de inicio de sesión expiró. Vuelve a intentarlo."};
 try{
  const tokenResponse=await fetch("https://discord.com/api/oauth2/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:DISCORD_CLIENT_ID,client_secret:DISCORD_CLIENT_SECRET,grant_type:"authorization_code",code:q.code,redirect_uri:DISCORD_REDIRECT_URI})});
  if(!tokenResponse.ok)return{statusCode:502,body:"Discord no aceptó el código OAuth. Revisa Redirect URI y credenciales."};
  const token=await tokenResponse.json();
  const userResponse=await fetch("https://discord.com/api/users/@me",{headers:{Authorization:`${token.token_type} ${token.access_token}`}});
  if(!userResponse.ok)return{statusCode:502,body:"No se pudo consultar el perfil de Discord."};
  const u=await userResponse.json();
  const sessionPayload=Buffer.from(JSON.stringify({id:u.id,username:u.username,global_name:u.global_name||null,avatar:u.avatar||null,exp:Math.floor(Date.now()/1000)+7*24*60*60})).toString("base64url");
  const sessionSignature=sign(sessionPayload,HR_SESSION_SECRET);
  const sessionCookie=`hr_session=${sessionPayload}.${sessionSignature}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`;
  return{statusCode:302,headers:{Location:"/?discord=connected","Set-Cookie":sessionCookie,"Cache-Control":"no-store"},body:""};
 }catch{return{statusCode:502,body:"No se pudo completar el inicio de sesión con Discord."};}
};