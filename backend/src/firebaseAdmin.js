const admin = require("firebase-admin");

const REQUIRED_FIREBASE_ENV_VARS = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY"
];

let app;
let initAttempted = false;
let initError = null;

function getFirebaseConfig() {
  return {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET
  };
}

function getMissingFirebaseEnvVars() {
  return REQUIRED_FIREBASE_ENV_VARS.filter((key) => !process.env[key]);
}

function hasFirebaseCredentials() {
  return getMissingFirebaseEnvVars().length === 0;
}

function initializeFirebaseApp() {
  if (app || initAttempted) {
    return app || null;
  }

  initAttempted = true;

  if (!hasFirebaseCredentials()) {
    return null;
  }

  try {
    const { projectId, clientEmail, privateKey, storageBucket } = getFirebaseConfig();

    app = admin.apps.length
      ? admin.app()
      : admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            clientEmail,
            privateKey
          }),
          storageBucket
        });
  } catch (error) {
    initError = error;
    app = null;
  }

  return app;
}

function getFirebaseStatus() {
  const firebaseApp = initializeFirebaseApp();

  if (firebaseApp) {
    return {
      configured: true,
      ready: true,
      reason: null
    };
  }

  if (initError) {
    return {
      configured: true,
      ready: false,
      reason: initError.message
    };
  }

  const missingEnvVars = getMissingFirebaseEnvVars();

  return {
    configured: missingEnvVars.length === 0,
    ready: false,
    reason: missingEnvVars.length
      ? `Missing Firebase env vars: ${missingEnvVars.join(", ")}`
      : "Firebase Admin is unavailable."
  };
}

function getFirebaseAdminApp() {
  return initializeFirebaseApp();
}

function getFirestore() {
  return getFirebaseAdminApp() ? admin.firestore() : null;
}

function getMessaging() {
  return getFirebaseAdminApp() ? admin.messaging() : null;
}

function getStorageBucket() {
  const bucketName = process.env.FIREBASE_STORAGE_BUCKET;
  return getFirebaseAdminApp() && bucketName ? admin.storage().bucket(bucketName) : null;
}

async function verifyIdToken(token) {
  if (!getFirebaseAdminApp()) {
    return null;
  }

  return admin.auth().verifyIdToken(token);
}

module.exports = {
  admin,
  getFirebaseAdminApp,
  getFirebaseStatus,
  getFirestore,
  getMessaging,
  getStorageBucket,
  verifyIdToken
};
