const { admin } = require("../firebaseAdmin");

async function requireAuth(request, response, next) {
  const header = request.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return response.status(401).json({ error: "Missing authorization token." });
  }

  try {
    const token = header.replace("Bearer ", "");
    const decodedToken = await admin.auth().verifyIdToken(token);
    request.user = decodedToken;
    return next();
  } catch (error) {
    return response.status(401).json({ error: "Invalid authorization token." });
  }
}

module.exports = {
  requireAuth
};
