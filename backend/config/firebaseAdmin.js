import admin from 'firebase-admin';

let initialized = false;
let configured = false;

function initFirebaseAdmin() {
  if (initialized) return configured;
  initialized = true;

  if (admin.apps.length > 0) {
    configured = true;
    return true;
  }

  try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      configured = true;
      return true;
    }

    if (
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
    ) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
      configured = true;
      return true;
    }
  } catch (err) {
    console.warn('[Firebase Admin] Invalid credentials configuration:', err.message);
  }

  configured = false;
  return false;
}

export function isFirebaseAdminConfigured() {
  return initFirebaseAdmin();
}

export async function verifyFirebaseIdToken(idToken) {
  if (!initFirebaseAdmin()) {
    const error = new Error(
      'Firebase Admin SDK is not configured on the server. Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or FIREBASE_SERVICE_ACCOUNT_JSON) to backend/.env.'
    );
    error.statusCode = 503;
    throw error;
  }
  return admin.auth().verifyIdToken(idToken);
}
