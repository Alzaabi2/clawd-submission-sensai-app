# SubmissionSensAI - BJJ Training App

A React Native mobile application for Brazilian Jiu-Jitsu training, coaching, and technique learning.

## Prerequisites

Before setting up this project, ensure you have the following installed:

### Required Software

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version`

2. **npm** (comes with Node.js)
   - Verify: `npm --version`

3. **Xcode** (for iOS development)
   - Version: 15.0 or higher
   - Download from Mac App Store
   - Install Command Line Tools: `xcode-select --install`

4. **CocoaPods** (for iOS dependencies)
   ```bash
   sudo gem install cocoapods
   ```
   - Verify: `pod --version`

5. **Expo CLI**
   ```bash
   npm install -g expo-cli
   ```

### iOS Simulator

- Open Xcode
- Go to Xcode → Settings → Platforms
- Download iOS 18.x Simulator (or latest version)

## Project Setup

### 1. Clone the Repository

```bash
git clone https://github.com/aishwaryavt5143/subsensai-app.git
cd subsensai-app
```

### 2. Install Node Dependencies

```bash
npm install
```

This will install all the required packages including:
- React Native 0.76.9
- Expo SDK 52
- React Native Purchases (for in-app subscriptions)
- Supabase (for backend services)
- And many more dependencies

### 3. Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_KEY=your_supabase_anon_key
```

### 4. Install iOS Dependencies

```bash
cd ios
export LANG=en_US.UTF-8
pod install
cd ..
```

**Note**: If you encounter encoding errors, always set `export LANG=en_US.UTF-8` before running `pod install`.

### 5. Build and Run

```bash
# Clear cache and start
npx expo start -c ;

# In the Expo dev tools, press 'i' to open iOS simulator
```