# Blanket Row Tracker

A mobile-friendly knitting row counter and color-block blanket length tracker. This is a standalone app, separate from Water-Tracking-App.

## Hosting and releases

GitHub Pages serves the static files from the `main` branch root. The app uses a relative service-worker scope so it cannot control other Pages projects on the same domain. For a new app release, update the version in `index.html`, `version.json`, and `sw.js` together. Commit and push, then allow Pages to deploy. The app checks for updates when opened.

## Back up or transfer progress

On the source tracker, open **Backup & transfer → Export progress** and copy the backup or download the JSON file. On the destination tracker, choose **Restore progress** and paste the backup or select the file. Confirm the restored row, repeat, yarn color, and length. Do not remove the old Home Screen app until the transfer has been verified. Progress is saved locally on the device; backups are not uploaded to GitHub.

## Source history

The initial application was built on ChatGPT Sites. Its source snapshots were migrated to this repository as chronological commits; each imported commit records its original source commit SHA. The GitHub copy is the primary source going forward.
