# Commfree Android app

The app code is in `www/`. GitHub builds the Android APK for you; nothing needs installing on your computer.

## One-time setup
1. Create a free account at github.com.
2. New repository > name it `commfree-app` > **Public** > Create. (Public so that people can download the APK. The repository holds no secrets.)
3. **Upload the app files first.** In the new repository: Add file > Upload files. Drag in **everything from this folder except the `.github` folder**: `www` folder, `scripts` folder, `package.json`, `capacitor.config.json`, `.gitignore`, `README.md`. Click Commit changes.
4. **Then add the build instructions.** Add file > **Create new file**. In the name box type exactly `.github/workflows/build-apk.yml` (typing the slashes creates the folders). Paste the whole content of `build-apk.yml` from this folder. Click Commit changes.
5. Open the **Actions** tab. A run called "Build Commfree APK" starts by itself (about 5-8 minutes). Wait for the green tick. If it shows a red cross, open it and send the error text to Claude.

## Your first APK
- Open the green run, scroll to **Artifacts**. Download `commfree-apk` (a zip with `commfree.apk` inside).
- The same file is on the repository's **Releases** page (right side of the repository home page). The permanent download link is:
  `https://github.com/YOUR-USERNAME/commfree-app/releases/latest/download/commfree.apk`

## IMPORTANT: save the signing key (first run only)
The first build creates a secret "signing key". Every future update must use the **same** key, otherwise phones refuse to update the app.
1. In the same run, download the artifact `KEEP-THIS-SAFE-signing-key` and open `secrets.txt`.
2. Repository > Settings > Secrets and variables > Actions > New repository secret. Create two secrets:
   - Name `KEYSTORE_PASSWORD`, value = the text after `KEYSTORE_PASSWORD=`
   - Name `KEYSTORE_BASE64`, value = the text after `KEYSTORE_BASE64=` (one very long line)
3. Keep `release.jks` and `secrets.txt` somewhere safe (email them to yourself). **Never put them in the repository.**
4. Do this **before** you give the app to real users. After that, press Actions > Build Commfree APK > Run workflow to make a new build signed with the saved key.

## Updating the app later
Change files in `www/` (or ask Claude for new ones), upload them to the repository, and a new APK builds automatically.

## Put the link on your website
In the website's `config.js` set `APK_URL` to the download link above, and upload the website again.
