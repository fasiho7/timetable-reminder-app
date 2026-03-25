const { getFirebaseStatus, verifyIdToken } = require("../firebaseAdmin");

async function requireAuth(request, response, next) {
  const firebaseStatus = getFirebaseStatus();
  const header = request.headers.authorization;

  if (!firebaseStatus.ready) {
    request.user = {
      uid: request.get("x-user-id") || "temporary-user",
      email: null,
      authBypassed: true
    };

    return next();
  }

  if (!header || !header.startsWith("Bearer ")) {
    return response.status(401).json({ error: "Missing authorization token." });
  }

  try {
    const token = header.replace("Bearer ", "");
    const decodedToken = await verifyIdToken(token);
    request.user = decodedToken;
    return next();
  } catch (error) {
    return response.status(401).json({ error: "Invalid authorization token." });
  }
}

module.exports = {
  requireAuth
};
