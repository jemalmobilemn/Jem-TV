# Jem TV
VLC-inspired IPTV and local media player for Web and Android.

## Run on the web
1. Install Node.js 20 or newer.
2. Run `npm install`
3. Run `npm run dev` and open the local URL.

## Build for web hosting
Run `npm install` then `npm run build`. Publish the `dist` folder on Netlify, Vercel or any static host.

## Android
1. Install Android Studio and configure Android SDK.
2. Run `npm install`
3. Run `npx cap add android` (only once).
4. Run `npm run android:sync`
5. Run `npm run android:open`, then build APK in Android Studio.

## Features
- IPTV-org public playlist as an optional starter source (availability depends on channel streams and region).
- Add M3U/M3U8 URL or local playlist file.
- Xtream Codes-compatible playlist URL generator (server, username, password).
- Search, groups, favorites, recently played.
- HLS playback via hls.js and browser-native playback fallback.
- Local audio/video file picker (browser/device support varies).
- Persistent playlist URL and favorites in browser storage.

## Important
Jem TV is a player, not a channel broadcaster. It does not include paid or private subscription credentials. Public playlist contents can change, streams can be offline or geo-restricted, and the actual number of working channels is not guaranteed. Use only streams you are authorized to access.
