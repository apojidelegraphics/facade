# facade

Build your whole profile before anyone sees it. Facade previews Instagram, TikTok, Snapchat, Discord and X profiles using your own photos.

- Site: https://apojidelegraphics.github.io/facade/
- App: https://apojidelegraphics.github.io/facade/app/

## How it's laid out

| Path | What it is |
| --- | --- |
| `index.html`, `assets/home.css`, `assets/home.js` | Home page |
| `app/index.html`, `app/app.js` | The app |
| `app/app.css` | Base layout and the Y2K skin |
| `app/steel.css` | Steel skin (the default) |
| `assets/art.js` | Draws the background artwork |
| `assets/sound.js` | Click sounds, off by default |
| `assets/screens/` | App screens shown on the home page |

There is no build step and no outside code. To try it locally, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Your data

Profiles and photos are saved in the browser (IndexedDB). Nothing is uploaded. Style > Save backup makes a file you can open on another device.

## Next

Nexus sign-in and syncing profiles between devices, with a switch to keep photos on the device.

## Credits

Made by Apoji Delegraphics and Studios. Fonts are Michroma and Barlow, under the SIL Open Font License (see `assets/fonts`). Facade makes mockups only and isn't connected to or endorsed by any of the apps it previews.
