const crypto = require("crypto");
function b64url(buf) { return Buffer.from(buf).toString("base64url"); }
function sign(value, secret) { return crypto.createHmac("sha256", secret).update(value).digest("base64url"); }
exports.handler = async () => {
 const { DISCORD_CLIENT_ID, DISCORD_REDIRECT_URI, HR_SESSION_SECRET } = process.env;
 if (!DISCORD_CLIENT_ID || !DISCORD_REDIRECT_URI || !HR_SESSION_SECRET) return { statusCode:500, body:"Faltan DISCORD_CLIENT_ID, DISCORD_REDIRECT_URI o HR_SESSION_SECRET en Netlify." };
 const nonce=b64url(crypto.randomBytes(32));
 const payload=b64url(JSON.stringify({nonce,exp:Math.floor(Date.now()/1000)+600}));
 const state=payload+"."+sign(payload,HR_SESSION_SECRET);
 const params=new URLSearchParams({client_id:DISCORD_CLIENT_ID,response_type:"code",redirect_uri:DISCORD_REDIRECT_URI,scope:"identify",state});
 return {statusCode:302,headers:{Location:"https://discord.com/oauth2/authorize?"+params.toString(),"Cache-Control":"no-store"},body:""};
};