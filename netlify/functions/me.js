const { json, sessionUser, isAdmin } = require('./lib/bond');
exports.handler = async (event) => {
  const user = sessionUser(event);
  if (!user) return json(200, { authenticated: false, isAdmin: false });
  return json(200, { authenticated: true, isAdmin: isAdmin(user), user });
};
