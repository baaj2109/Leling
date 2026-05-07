import { Global, Module } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { FIRESTORE } from './firestore.token';

function buildApp(): admin.app.App {
  if (admin.apps.length) return admin.app();

  const projectId =
    process.env.FIREBASE_PROJECT_ID ??
    process.env.GCLOUD_PROJECT ??
    'leling-local';

  // When FIRESTORE_EMULATOR_HOST is set, firebase-admin routes Firestore
  // calls to the emulator and skips credential validation, so we can
  // initialize with just a projectId.
  // For real Firebase, set GOOGLE_APPLICATION_CREDENTIALS to a service-account
  // JSON path (or run on a Google Cloud VM) before launching.
  const usingEmulator = !!process.env.FIRESTORE_EMULATOR_HOST;

  if (usingEmulator) {
    return admin.initializeApp({ projectId });
  }
  return admin.initializeApp({
    projectId,
    credential: admin.credential.applicationDefault(),
  });
}

const app = buildApp();
const firestore = app.firestore();
firestore.settings({ ignoreUndefinedProperties: true });

@Global()
@Module({
  providers: [{ provide: FIRESTORE, useValue: firestore }],
  exports: [FIRESTORE],
})
export class FirebaseModule {}
