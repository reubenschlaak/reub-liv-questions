# Reub + Liv Questions

A mobile-first conversation card game with 12 categories, shuffled decks, favorites, and offline support.

## Publish with GitHub Pages

1. Create a new GitHub repository (for example, `reub-liv-questions`). Choose **Public** for free GitHub Pages publishing.
2. Unzip the project. Upload **all files inside** the extracted folder to the repository root (not the containing folder or zip). Commit the upload to the `main` branch.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`. Click **Save**.
5. Wait for the deployment to finish. Open the link displayed in the Pages settings. It will normally be `https://YOUR-USERNAME.github.io/reub-liv-questions/`.

## Add to iPhone

1. Open the published GitHub Pages URL in **Safari**.
2. Tap **Share** (the square with an upward arrow).
3. Choose **Add to Home Screen**. On supported iOS versions, leave **Open as Web App** enabled.
4. Tap **Add**. The icon will appear on your Home Screen.

## How it works

- Shuffle every question or select a single category.
- Tap Next or Back; a category's deck won't repeat until all its cards have appeared, unless you manually reshuffle.
- Tap the heart to keep your favorite questions and use the Saved tab to play them.
- Deck progress and favorites are stored in the current browser/app using local storage. They are not synced across phones and clearing site data will erase them.
- After the installed site has loaded successfully once and its service worker finishes caching, it works offline.
- No backend, account, API keys, subscription or dependencies required.

To edit the questions, change `questions.js`. If updating files later, change the cache version in `sw.js` to refresh offline copies.

## Preview locally

Open `index.html` in a browser for the core game. Offline caching and installation require GitHub Pages or a local HTTP server; do not expect them on a file:/// URL.
