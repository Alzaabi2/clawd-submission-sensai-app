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
# API Configuration
# Use http://localhost:3001 for local development
# Use https://subsensai-api.onrender.com for production
EXPO_PUBLIC_API_BASE_URL=https://subsensai-api.onrender.com

# Supabase Configuration (get from Supabase Dashboard > Settings > API)
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

**Where to get Supabase credentials:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Settings → API**
4. Copy:
   - **Project URL** → `EXPO_PUBLIC_SUPABASE_URL`
   - **Publishable key** (or "anon" key) → `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

**Note:** The `.env` file is gitignored for security. Never commit credentials to version control.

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
# Option 1: Development mode (for daily work)
npx expo start

# Then press 'i' for iOS or 'a' for Android

# Option 2: Native build (after npm install or config changes)
npx expo run:ios
```

## Development Workflow

### Regular Development (Most Common)

When you change JavaScript/React code:

```bash
npx expo start
# Press 'i' for iOS simulator
```

Hot reload will handle updates automatically! 🔥

### After Installing New Packages

When you add native modules or update dependencies:

```bash
npm install
npx expo prebuild --clean
npx expo run:ios
```

## Troubleshooting

### ❌ Error: "Failed to resolve plugin for module"

**Example:** `PluginError: Failed to resolve plugin for module "expo-image-picker"`

**Solution:**
```bash
npx expo install expo-image-picker
npx expo prebuild --clean
npx expo run:ios
```

**Why this works:**
- `npx expo install` ensures version compatibility with your Expo SDK
- `prebuild --clean` regenerates native code with the correct configuration

---

### ❌ Error: "Unable to find module dependency: 'ReactAppDependencyProvider'"

**Solution:**
```bash
# 1. Clean iOS build artifacts
cd ios
rm -rf Pods Podfile.lock build
cd ..

# 2. Clean Xcode derived data
rm -rf ~/Library/Developer/Xcode/DerivedData/*

# 3. Reinstall dependencies
rm -rf node_modules
npm install

# 4. Regenerate native code
export LANG=en_US.UTF-8
npx expo prebuild --platform ios --clean

# 5. Build and run
npx expo run:ios
```

---

### ❌ CocoaPods UTF-8 Encoding Error

**Error:** `Unicode Normalization not appropriate for ASCII-8BIT`

**Solution:**
```bash
export LANG=en_US.UTF-8
cd ios
pod install
```

**Permanent fix:** Add to your `~/.zshrc` or `~/.bash_profile`:
```bash
export LANG=en_US.UTF-8
```

---

### ❌ RCT-Folly Version Mismatch

**Solution:**
```bash
cd ios
rm -rf Pods Podfile.lock
pod repo update
export LANG=en_US.UTF-8
pod install
```

---

### 🧹 Nuclear Option (When Everything Fails)

Complete clean rebuild:

```bash
# Clean everything
rm -rf node_modules package-lock.json ios/ android/

# Fresh install
npm install

# Set encoding (for CocoaPods)
export LANG=en_US.UTF-8

# Regenerate native code
npx expo prebuild --clean

# Build and run
npx expo run:ios
```

## Git Workflow

```bash
# See what changed
git status

# Fetch most recent changes
git fetch

# Pull main branch into your codebase
git pull origin main

# Add your changes
git add .

# Commit with a message
git commit -m "Your descriptive message"

# Push to remote
git push
```

**Note:** The `ios/` and `android/` folders are ignored in `.gitignore` because they're generated by `expo prebuild`.