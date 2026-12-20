# Charades

A phone app for charades words. Static files only. Pages publishes it through `.github/workflows/deploy.yml`.

- **Word banks** are grouped into clusters. A switch on a cluster turns all its banks on or off, and each bank has its own switch. The built-in banks are in `js/words.js`.
- **Your own banks**: tap + to add one. To edit a built-in bank, use "Make my own copy".
- **QR codes**: tap a bank and choose Share QR, or tap the QR icon on a cluster to share the whole cluster. Each code is a link, `…/?add=<data>`, where the data is the banks' JSON, compressed and base64url-encoded. If a share is too big for one code, it is split across several (`&part=2-3&id=…`) that can be scanned in any order. Scan QR also takes a photo, a pasted link, or a QR code holding a plain list of words.
- **Draw a word** gives one word at a time, with an optional timer. **Team game** has timed turns, Got it / Skip, a summary you can correct, and scores.
- Vendored: `vendor/qrcode.js` (Kazuhiko Arase, MIT) and `vendor/jsQR.js` (Apache-2.0, loaded only on phones without a built-in QR reader).
- `node tools/make-icons.js` redraws the icons and launch screens.
- Local preview: the `charades` entry in `Desktop\Claude\.claude\launch.json` (port 5183).
