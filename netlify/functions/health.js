exports.handler = async () => ({
  statusCode: 200,
  headers: {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"},
  body: JSON.stringify({
    ok:true, service:"HR Games API", hosting:"Netlify Functions",
    version:"1.0.0", bondConnected:false, discordConnected:false,
    realRewardsEnabled:false, message:"HR Games backend funcionando."
  })
});
