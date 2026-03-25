# ClassAlert

ClassAlert is a full timetable reminder app built with React Native + Expo on the frontend and Node.js + Express on the backend. Users log in with Firebase Auth, upload a timetable image from their gallery, send it through Google Vision OCR, store the parsed weekly schedule in Firestore, and receive Firebase Cloud Messaging reminders before class.

## Features

- Firebase email authentication
- Home screen for today's classes
- Upload timetable image from the gallery
- Google Vision OCR timetable extraction
- Weekly schedule view stored in Firestore
- Settings screen for 15 / 30 / 60 minute reminders
- Firebase Storage uploads for timetable images
- FCM device token registration and backend reminder scheduler

## Project Structure

```text
.
|-- App.tsx
|-- src/
|-- backend/
|-- firebase/
|-- package.json
```

## Frontend Setup

1. Install dependencies in the repo root:

```bash
npm install
```

2. Copy the environment template and fill in your Firebase values:

```bash
cp .env.example .env
```

3. Start the Expo app:

```bash
npx expo start
```

The app is designed so the frontend lives at the repository root, which is why `npx expo start` works directly from this folder.

## Backend Setup

1. Install backend dependencies:

```bash
cd backend
npm install
```

2. Copy the backend environment file and provide your Firebase Admin and Google Cloud credentials:

```bash
cp .env.example .env
```

3. Start the API server:

```bash
npm run dev
```

The backend defaults to `http://localhost:4000`.

## Required Environment Variables

### Root `.env`

Required:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`
- `EXPO_PUBLIC_BACKEND_URL`

Optional:

- `EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID` for Firebase Analytics-enabled web builds

### `backend/.env`

Required for local backend startup and Vercel:

- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `FIREBASE_STORAGE_BUCKET`

Optional:

- `PORT` for local development only. Vercel injects its own runtime port.
- `GOOGLE_CLOUD_PROJECT_ID`
- `GOOGLE_CLOUD_CLIENT_EMAIL`
- `GOOGLE_CLOUD_PRIVATE_KEY`
- `CRON_SECRET` to protect the reminder runner endpoint. Strongly recommended for Vercel.

The Google Cloud Vision variables are optional because the backend falls back to the Firebase service account when separate Vision credentials are not supplied.

## Firebase Configuration Checklist

1. Create a Firebase project.
2. Enable Authentication with Email/Password.
3. Create a Firestore database.
4. Enable Firebase Storage.
5. Enable Cloud Messaging.
6. Deploy the rules from `firebase/firestore.rules` and `firebase/storage.rules`.
7. Add `google-services.json` and `GoogleService-Info.plist` if you are building native binaries for notifications.

## Google Vision Setup

1. Enable the Vision API in Google Cloud.
2. Create a service account with Vision access.
3. Copy the Vision service account values into `GOOGLE_CLOUD_PROJECT_ID`, `GOOGLE_CLOUD_CLIENT_EMAIL`, and `GOOGLE_CLOUD_PRIVATE_KEY` if you do not want to reuse the Firebase Admin service account.

## Vercel Deployment

1. Create a Vercel project with `backend/` set as the Root Directory.
2. Add the required Firebase Admin variables from `backend/.env.example` in the Vercel project settings.
3. Add `CRON_SECRET` in Vercel so the scheduled reminder endpoint is protected.
4. Deploy with the included `backend/vercel.json`. It rewrites requests into the Express function and schedules `/api/reminders/run`.
5. Update the frontend `EXPO_PUBLIC_BACKEND_URL` to your deployed Vercel domain.

Notes:

- The Vercel deployment is for the Node backend only. The Expo app still runs separately through Expo or native builds.
- The scheduled reminder route uses Vercel Cron Jobs. Per-minute schedules such as `* * * * *` require a Vercel Pro or Enterprise plan. Hobby projects are limited to daily cron execution.
- If you stay on Hobby, deploy the API on Vercel and run reminder delivery from another scheduler or worker process instead of the included per-minute cron.

## How The Flow Works

1. User signs in with Firebase email auth.
2. User picks a timetable image on the Upload screen.
3. The app uploads that image to Firebase Storage.
4. The image is also sent to the Express backend as multipart form data.
5. Google Vision extracts raw text.
6. The backend parser converts OCR text into a structured weekly timetable.
7. The parsed schedule is written to Firestore under `schedules/{uid}`.
8. The app reads Firestore live and updates the Home and Schedule screens.
9. The backend cron job checks every minute and sends FCM reminders before due classes.

## Notes About Notifications

- The code registers device tokens through Expo Notifications and stores them in Firestore.
- FCM delivery requires Firebase Cloud Messaging to be configured for your native app builds.
- On Expo Go, push token behavior can vary by platform. Android native/dev builds are the most reliable path for direct FCM token delivery.

## Useful Commands

```bash
npx expo start
npm run backend
npm --prefix backend run dev
```
