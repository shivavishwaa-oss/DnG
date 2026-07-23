# DnG AI Nutrition Label Scan

DnG can photograph a packaged-food nutrition label, extract its macros and micros, and add one printed serving to today's food log. The app sends the photo to the backend URL you configure. The backend, not the APK, communicates with OpenAI.

## Important: replace the exposed key

The API key pasted into chat earlier must be revoked in the OpenAI dashboard. Create a new key afterward. Never paste a key into chat, `app.js`, `index.html`, the APK, or the DnG **AI backend URL** field.

## 1. Create the local server configuration

Open PowerShell in this project and run:

```powershell
cd "C:\Users\shiva\Documents\Codex\2026-06-07\i-wana-build-an-app-from\server"
Copy-Item .env.example .env
notepad .env
```

In the `.env` file, replace only the value after `OPENAI_API_KEY=` with your newly created key. Keep the other lines unchanged for now. Save the file and close Notepad.

`server/.env` is ignored by Git and must remain private.

## 2. Start the server

In the same PowerShell window, run:

```powershell
npm.cmd install
npm.cmd start
```

The server is ready when it prints `DnG scan server running on http://localhost:8787`.

You can test that it is running by opening this in a browser on the PC:

```text
http://localhost:8787/health
```

It should show `"ok": true` and `"configured": true`. Do not close the PowerShell window while scanning from the phone.

## 3. Connect the app

In DnG, open **Settings** and enter this in **AI backend URL**.

For a browser on the same PC:

```text
http://localhost:8787/api/scan-nutrition
```

For the APK on a phone connected to the same Wi-Fi:

```text
http://YOUR-PC-LAN-IP:8787/api/scan-nutrition
```

To find the PC LAN IP, open another PowerShell window and run:

```powershell
ipconfig
```

Use the `IPv4 Address` under the Wi-Fi adapter. For example, if it is `192.168.1.42`, enter:

```text
http://192.168.1.42:8787/api/scan-nutrition
```

Tap **Save settings**. The Android build allows this local HTTP address only so same-Wi-Fi testing works. For a server you keep online or use outside your home Wi-Fi, deploy it with HTTPS and replace this URL with the HTTPS endpoint.

## 4. Scan a product

1. Open **Food**.
2. Tap **Scan product nutrition**.
3. Take a clear, well-lit photo of only the nutrition table.
4. DnG compresses the image before upload, then logs one serving from the label into today's meal log.

The card below the photo shows what was added. Check the values against the package, especially serving size, sodium, and units. A nutrition label cannot tell how much you actually ate, so the scan intentionally logs the printed serving rather than guessing your consumption.

## 5. Build the updated APK

From the project root:

```powershell
cd "C:\Users\shiva\Documents\Codex\2026-06-07\i-wana-build-an-app-from"
npm.cmd run build:web
npx.cmd cap sync android
```

Then open the `android` folder in Android Studio and use **Build > Build APK(s)**. The generated APK will be under `android\app\build\outputs\apk\debug\app-debug.apk` for a debug build.

## Troubleshooting

- **"Set the AI backend URL in Settings first"**: enter and save the backend URL described above.
- **"Could not reach the AI server"**: keep the scan-server PowerShell window open, use the PC's LAN IP instead of `localhost` on the phone, and make sure both devices are on the same Wi-Fi.
- **Windows asks about Firewall**: allow Node.js on private networks so the phone can reach port `8787`.
- **`configured: false` on `/health`**: create `server/.env`, add a new OpenAI key, and restart `npm start`.
- **Image is too large or unclear**: crop/retake a close photo of just the nutrition table.
- **Numbers do not match the label**: do not rely on that entry; delete it and enter the food manually. Label scans are an assistive extraction feature, not medical advice.
