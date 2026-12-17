const { sessionUser, isAdmin } = require('./lib/bond.cjs');

exports.handler = async (event) => {
  const user = sessionUser(event);
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };

  if (!user) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ authenticated: false, isAdmin: false })
    };
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      authenticated: true,
      isAdmin: isAdmin(user),
      user: {
        id: user.id,
        username: user.username,
        global_name: user.global_name,
        avatar: user.avatar
      }
    })
  };
};