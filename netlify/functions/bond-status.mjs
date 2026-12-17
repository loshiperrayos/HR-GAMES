import bond from './lib/bond.cjs';
const {sessionUser,isAdmin,authorizedMcp,getCredentials}=bond;
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});}
export default async(request,context)=>{
 const event={headers:{cookie:request.headers.get('cookie')||''}},user=sessionUser(event);
 if(!user)return json({ok:false,authenticated:false},401);
 if(!isAdmin(user))return json({ok:false,message:'No autorizado.'},403);
 try{
  const credentials=await getCredentials(user.id);
  if(!credentials)return json({ok:true,connected:false,realRewardsEnabled:false});
  const result=await authorizedMcp(user.id,'tools/call',{name:'list_servers',arguments:{}},2);
  const structured=result?.structuredContent;let servers=structured?.servers||structured?.items||[];
  if(!servers.length&&Array.isArray(result?.content))for(const item of result.content)if(item.type==='text'){try{const parsed=JSON.parse(item.text);servers=parsed.servers||parsed.items||parsed;}catch{}}
  return json({ok:true,connected:true,realRewardsEnabled:false,scopes:credentials.scope,servers:Array.isArray(servers)?servers.map(s=>({id:s.id||s.guildId||s.serverId,name:s.name||s.guildName||'Servidor'})):[]});
 }catch(error){return json({ok:false,connected:false,realRewardsEnabled:false,message:String(error.message||error)},502);}
};