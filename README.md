# Popcorn Picks

A browser-based movie discovery app. It uses TMDB for movie data and local storage for the watchlist, account demo, and preferences.

## Run locally

1. Add a TMDB v3 API key to `script/config.js`.
2. Serve the project folder with a local web server.
3. Open `pages/index.html` in the browser.

The app needs an internet connection to load movie data. The API key is included in browser requests, so this setup is intended for a learning project rather than a production service.

## Project layout

- `pages/` contains the app pages.
- `script/` contains page behavior and local storage helpers.
- `style/style.css` contains shared responsive and theme styles.
