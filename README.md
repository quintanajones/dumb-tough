# Dumb-Tough

A phone app (Expo / React Native + Firebase) that plots your crew on a political-compass-style chart:

- **x axis:** Weak (left) → Tough (right)
- **y axis:** Dumb (bottom) → Smrt (top)

Tap a member's photo under the chart to move them up to two points on either axis and log what happened.
Every move lands in the **Annals**.

## Features

- Splash screen: *"If You're Gonna Be Dumb, You Gotta Be Tough"*, then *-Roger Alan Wade*, then *-Josh Gable*
- Home screen with **New Event** / **Load Event**
- In-game menu: **New Event · Load Event · Members · Annals**
- New Event: name the event, tick who's involved, edit or add default members
- Load Event: pick an event to load, or delete one (with an "Are you sure?" pop-up)
- Members (window titled "<event name> Members"): add, edit (name + photo) or remove members of the current event
- Data lives in Firebase Firestore and syncs live between phones. Uploaded photos are shrunk to small
  thumbnails and stored in Firestore too, so the free Spark plan is enough (no Storage bucket needed).

## Install on your phone (no app store)

Open **https://quintanajones.github.io/dumb-tough/** on your phone, then:

- **iPhone (Safari):** Share button → **Add to Home Screen**
- **Android (Chrome):** ⋮ menu → **Add to Home screen** / **Install app**

It opens full-screen from the home-screen icon like a normal app. Every push to `main`
rebuilds and republishes it via `.github/workflows/deploy-web.yml`.

## Setup (for development)

1. **Install:** `npm install`
2. **Firebase project.** In the [Firebase console](https://console.firebase.google.com):
   - Create a project and add a **Web app** (its config works for the Expo app).
   - **Authentication → Sign-in method:** enable **Anonymous**.
   - Create a **Firestore Database**.
3. **Config:** already set in `src/firebase.ts` (project `dumb-tough`). To use another project, `cp .env.example .env` and fill it in.
4. **Rules:** deploy the included rules with the Firebase CLI:
   `npx firebase-tools login`, then `npx firebase-tools use --add`, then `npx firebase-tools deploy --only firestore:rules`
   (or paste `firestore.rules` into the console's Firestore → Rules tab and click Publish)
5. **Run:** `npx expo start`, then scan the QR code with **Expo Go** on your phone.

To build an installable app, use EAS Build: `npx eas-cli@latest build -p android` (or `-p ios`).

## Default members

The seven default members' photos are in `assets/members/1.jpg` … `7.jpg`. Their names are in
`src/defaultMembers.ts`. The first time the app runs, it copies them into Firestore (`roster` collection).
After that, edit them in the app (New Event → Edit) or delete the `roster` collection to re-seed.

## Code map

| Path | What |
|---|---|
| `App.tsx` | Splash → Home → Game flow |
| `src/firebase.ts` | Firebase init + anonymous sign-in |
| `src/data.ts` | All Firestore/Storage reads and writes |
| `src/components/Compass.tsx` | The chart and animated member tokens |
| `src/components/*Modal.tsx` | New Event, Load Event, Event Members, member editor, move window, annals |
| `src/types.ts` | Data types; `LIMIT` sets the chart range (default ±10) |
