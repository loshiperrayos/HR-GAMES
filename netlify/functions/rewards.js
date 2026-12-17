// Recompensas reales desactivadas hasta verificar una integración oficial con Bond.
exports.handler = async () => ({
  statusCode: 501,
  headers: {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"},
  body: JSON.stringify({ok:false,bondConnected:false,realRewardsEnabled:false,message:"Las recompensas reales siguen desactivadas."})
});
