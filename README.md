# Stream Command Center

A zero-delay broadcast command center for OBS Studio control, 1-click platform auto-connect, multi-platform video syndication (upload once, publish everywhere), live viewer telemetry, and unified multi-platform chat. Runs locally with zero setup and deploys cleanly to Vercel through GitHub.

## Run Locally

Requires Node.js 20 or newer.

1. Install dependencies:

```bash
npm install
```

2. Optional: create `.env` from `.env.example` (set `APP_SECRET` to a random secret, and add `MONGODB_URI` if connecting to MongoDB locally; when `MONGODB_URI` is omitted, data persists to built-in zero-config storage in `data/local-dev.json`).
3. Start the server:

```bash
npm start
```

Open `http://127.0.0.1:4173`. When opening the dashboard from another device on your LAN, use the host computer's LAN address, such as `http://192.168.0.188:4173`.

`APP_SECRET` signs session cookies and encrypts saved platform credentials with AES-256-GCM.

### YouTube OAuth: “Google hasn’t verified this app”

This warning is controlled by the Google Cloud project used for `YOUTUBE_CLIENT_ID`; it cannot be removed by changing the app’s callback code. The app requests the `youtube.force-ssl` scope for YouTube Live Chat and Community post publishing.

- **For development:** In Google Cloud Console, open **Google Auth Platform > Audience** and add the Google account you are signing in with under **Test users**. Keep the app in **Testing**. The warning remains, but listed testers can continue.
- **For public sign-in:** Configure the app’s branding and verified domain, publish the consent screen to **In production**, and submit the requested YouTube scope for OAuth verification. Google removes the warning after it approves the app.
- Create a **Web application** OAuth client and add the exact callback URL for your deployment under **Authorized redirect URIs**: `https://YOUR_DOMAIN/auth/youtube/callback`. For local use, add `http://localhost:4173/auth/youtube/callback` too. Set that client’s ID and secret as `YOUTUBE_CLIENT_ID` and `YOUTUBE_CLIENT_SECRET` in `.env` or your hosting environment.

YouTube Community text publishing uses the YouTube Posts API. Google currently limits this API to approved pilot Google Cloud projects; connecting a channel alone does not grant pilot access. Public API access is planned for 2027. Posts are text-only and publish immediately in this app. If Google rejects a Community post, confirm the app's Google Cloud project has pilot access; YouTube Live Chat can still work without it.

---

## Deploy With GitHub And Vercel

Stream Command Center is designed to run on Vercel **out of the box with zero external dependencies required**, while seamlessly scaling to **MongoDB Atlas** when configured.

### Zero-Config Vercel Deploy (Instant)

1. Open [Vercel New Project](https://vercel.com/new).
2. Import your GitHub repository (`Rnrezanur/Stream-Command-Center`).
3. Set Environment Variable:
   - `APP_SECRET` = any random 32+ character string
4. Click **Deploy**. The app works immediately without throwing errors.

### Persistent MongoDB Atlas Database (Required for Cloud Scheduling)

If you want persistent data across Vercel serverless cold starts:

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Copy your connection string (`MONGODB_URI`).
3. In Atlas **Network Access**, allow access from `0.0.0.0/0` (for dynamic Vercel cloud IPs).
4. In Vercel Project Settings > **Environment Variables**, add:

```text
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=stream_command_center
APP_SECRET=long-random-application-secret
```

5. Redeploy. All collections (`users`, `platform_settings`, `obs_agents`, `obs_commands`, `videos`) and their indexes are created automatically on the first request.
6. Scheduled delivery uses Vercel Schedules and Queues, so scheduled posts need persistent MongoDB storage; Vercel's temporary filesystem is not durable. Vercel Hobby has a 15-minute delivery window and includes 500 schedule creations plus 5,000 runs per month. Other plans have tighter timing windows.

Visit `/api/health` on your deployed domain to verify `ok: true`.

---

## Social Publishing

The Publishing Studio supports real Facebook Page feed posts with text or a single image, X text posts when X publishing is connected, and YouTube Community text posts for approved YouTube Posts API pilot projects. You can publish immediately or schedule Facebook and X text posts, view scheduled and published items in a calendar, and cancel pending scheduled posts. Each destination reports its actual result; unsupported destinations are not shown as successful.

---

## Features

- **Zero-Config Vercel Deployment**: No crash if `MONGODB_URI` is not provided; automatically runs in resilient zero-config storage mode, and upgrades to MongoDB Atlas when `MONGODB_URI` is added.
- **Social Publishing Studio**: Publish Facebook Page posts and photos, X text posts, and YouTube Community text posts for approved API pilot projects; schedule supported posts and review them in a calendar.
- **1-Click Launch & Auto-Connect**: Launch into the Command Center in one click and auto-connect YouTube Live, Twitch, and Facebook Live channels instantly.
- **Zero-Delay Optimistic Controls**: Instant visual feedback for Stream, Record, Mic Mute, Scene Switching, and Multi-Platform Chat.
- **Encrypted Credentials & Secure Sessions**: AES-256-GCM encryption for API/OAuth secrets, `scrypt` password hashing, and signed `HttpOnly` cookies.
- **OBS WebSocket 5.x Integration**: Direct local WebSocket connection and remote HTTPS agent support.
- **Unified Multi-Platform Chat**: Filter comments across YouTube, Twitch, and Facebook, and broadcast replies directly from the command center.

---

## OBS Setup

1. Open OBS Studio.
2. Open **Tools > WebSocket Server Settings**.
3. Enable the server, use port `4455`, and set a password (optional).
4. Click **Connect OBS** in the dashboard (it also auto-attempts `ws://127.0.0.1:4455` on sign-in).
5. For another device on the LAN, use the OBS computer's address, such as `ws://192.168.0.188:4455`.

### Hosted OBS Remote Agent (For HTTPS / Vercel)

When accessing the dashboard over HTTPS, browser security blocks direct unencrypted `ws://` to local IPs. The included lightweight agent solves this:

1. Click **Connect Remote OBS** in the deployed dashboard.
2. Generate a pairing code.
3. Paste and run the single command in PowerShell on your streaming PC:
   ```powershell
   irm https://your-domain.vercel.app/obs-agent.js -OutFile obs-agent.js; $env:RELAYCAST_URL="https://your-domain.vercel.app"; $env:RELAYCAST_PAIRING_CODE="YOUR_CODE"; node obs-agent.js
   ```

---

## Platform Setup (Manual / Custom API)

Sign in, then click **Configure** on any platform card or open **Platform Settings**:

- **YouTube**: API key or Google OAuth (`YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`), Channel ID.
- **Twitch**: Client ID, OAuth or App Access Token (`TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`), Channel name.
- **Facebook**: Sign in through Meta. To discover and publish to Pages automatically, configure the Page management use case and enable `pages_show_list`, `pages_read_engagement`, and `pages_manage_posts` for your Meta app. Then set `FACEBOOK_OAUTH_SCOPES=public_profile,email,pages_show_list,pages_read_engagement,pages_manage_posts` in `.env` or Vercel and reconnect. For users outside the app's roles, Meta App Review may be required. Once granted, Page discovery and token storage happen automatically. Scheduling on Vercel requires MongoDB; no per-user token setup is needed.
