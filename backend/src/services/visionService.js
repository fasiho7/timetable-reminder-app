const vision = require("@google-cloud/vision");

const REQUIRED_VISION_ENV_VARS = ["GOOGLE_CLOUD_PROJECT_ID", "GOOGLE_CLOUD_CLIENT_EMAIL", "GOOGLE_CLOUD_PRIVATE_KEY"];
let client;
let initError;

function getMissingVisionEnvVars() {
  const hasGoogleCloudCredentials = REQUIRED_VISION_ENV_VARS.every((key) => Boolean(process.env[key]));
  const hasFirebaseFallbackCredentials = ["FIREBASE_PROJECT_ID", "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY"].every(
    (key) => Boolean(process.env[key])
  );

  if (hasGoogleCloudCredentials || hasFirebaseFallbackCredentials) {
    return [];
  }

  return REQUIRED_VISION_ENV_VARS.filter((key) => !process.env[key]);
}

function getVisionCredentials() {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.GOOGLE_CLOUD_CLIENT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_CLOUD_PRIVATE_KEY || process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return {
    projectId,
    credentials: {
      client_email: clientEmail,
      private_key: privateKey.replace(/\\n/g, "\n")
    }
  };
}

function getVisionClient() {
  if (client === null) {
    return null;
  }

  if (!client) {
    const credentials = getVisionCredentials();

    if (!credentials) {
      client = null;
      return null;
    }

    try {
      client = new vision.ImageAnnotatorClient(credentials);
    } catch (error) {
      initError = error;
      client = null;
    }
  }

  return client;
}

function getVisionStatus() {
  const visionClient = getVisionClient();

  if (visionClient) {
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

  const missingEnvVars = getMissingVisionEnvVars();

  return {
    configured: missingEnvVars.length === 0,
    ready: false,
    reason: missingEnvVars.length
      ? `Missing Google Vision env vars: ${missingEnvVars.join(", ")}`
      : "Google Vision OCR is unavailable."
  };
}

async function extractTimetableText(imageBuffer) {
  const visionClient = getVisionClient();

  if (!visionClient) {
    return "";
  }

  try {
    const [result] = await visionClient.textDetection({
      image: {
        content: imageBuffer
      }
    });

    const text = result.fullTextAnnotation?.text || result.textAnnotations?.[0]?.description || "";
    return text.trim();
  } catch (error) {
    error.statusCode = 503;
    error.message = "Google Vision OCR is temporarily unavailable.";
    throw error;
  }
}

module.exports = {
  getVisionStatus,
  extractTimetableText
};
