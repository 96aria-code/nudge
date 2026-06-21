/**
 * Google OAuth Setup (one-time, ~5 minutes):
 *
 * 1. Open https://console.cloud.google.com/
 * 2. Create a project (or select an existing one)
 * 3. APIs & Services → OAuth consent screen → External → fill in App name + email
 * 4. APIs & Services → Credentials → "+ Create Credentials" → OAuth client ID
 *    Web:     Application type "Web application"
 *             Authorized redirect URIs: https://auth.expo.io/@<your-expo-username>/nudgego
 *    Android: Application type "Android"
 *             Package name: com.nudgego (or your bundle ID from app.json)
 *             SHA-1: run `eas credentials` or `keytool -list -v -keystore ~/.android/debug.keystore`
 * 5. Paste both resulting Client IDs below.
 *
 * Apple Sign In works automatically in Expo Go on a real iOS device.
 * No credentials needed here for Apple.
 */
export const GOOGLE_WEB_CLIENT_ID     = '660128253485-eqal74tclk242hko1br9g8nh5b975h0i.apps.googleusercontent.com';
// Create a separate Android OAuth client in Google Console and paste the ID here.
// Until then the app loads fine but Android Google Sign-In will fail gracefully.
export const GOOGLE_ANDROID_CLIENT_ID = '';
