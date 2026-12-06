# DILITOR

A fast, tactile mobile gallery cleaner built with Expo and React Native. Swipe through your camera roll one photo or video at a time—keep what matters, stage clutter for review, and clear storage safely.

## Purpose

Camera rolls fill up quickly with duplicates, blurry shots, and old screenshots. **DILITOR** makes cleaning your photo library effortless:

- **Swipe-First Triage:** Swipe **left to keep** or **right to delete** (with haptic feedback and undo support).
- **Safe Batch Review:** Items swiped for deletion are staged in a review queue first, so nothing is permanently removed until you confirm.
- **Flexible Filtering:** Filter your library by **Year**, **Month**, and **Media Type** (Photos, Videos, or All Media).
- **Choose by Gallery:** Pick an exact starting photo from an iOS-style gallery grid with a fast-scroll month/year scrubber.

## Screenshots

| Swipe Deck | Filter Library | Gallery Scrubber |
| :---: | :---: | :---: |
| ![Swipe Deck](docs/screenshots/deck.png) | ![Filter Library](docs/screenshots/filter.png) | ![Gallery Scrubber](docs/screenshots/gallery.png) |

> *Drop your device screenshots into `docs/screenshots/` (`deck.png`, `filter.png`, `gallery.png`) to display them here.*

## Tech Stack

- **Framework:** [Expo](https://expo.dev/) (`~58.0.25`) & [React Native](https://reactnative.dev/) (`0.88.1`)
- **Navigation:** [Expo Router](https://docs.expo.dev/router/introduction/) (`~58.0.5`)
- **Language:** TypeScript (`~6.0.3`)
- **State Management:** [Zustand](https://zustand-demo.pmnd.rs/) (`^5.0.11`) with `@react-native-async-storage/async-storage`
- **Gestures & Animations:** `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`
- **Media & Native APIs:** `expo-media-library`, `expo-image`, `expo-video`, `expo-haptics`
- **Icons:** `lucide-react-native` & `react-native-svg`

## How to Install

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- [Expo Go](https://expo.dev/go) on your iOS/Android device, or Xcode / Android Studio for a local development build

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Woozie02/dilitor.git
   cd dilitor
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npx expo start
   ```

4. **Run on a device or simulator:**
   - Scan the QR code with **Expo Go** (Android) or the **Camera** app (iOS).
   - Or run directly on a simulator/emulator:
     ```bash
     npx expo start --ios
     npx expo start --android
     ```
