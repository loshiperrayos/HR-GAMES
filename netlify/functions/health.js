
exports.handler = async () => {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      status: "online",
      project: "HR Games",
      bond: "pending",
      rewards: "disabled"
    })
  };
};
