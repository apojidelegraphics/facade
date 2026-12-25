<p align="center">
  <a href="https://apojidelegraphics.github.io/facade/"><img src="assets/readme/banner.webp" alt="Facade, a profile manager. Put up a good front." width="100%"></a>
</p>

<p align="center">
  <a href="https://apojidelegraphics.github.io/facade/app/"><img src="assets/readme/btn-launch.png" alt="Launch Facade" height="46"></a>
  &nbsp;
  <a href="https://apojidelegraphics.github.io/facade/"><img src="assets/readme/btn-site.png" alt="Visit the site" height="46"></a>
</p>

<p align="center"><b>Build your whole profile before anyone sees it.</b><br>Free, runs in your browser, no account needed.</p>

---

## Desktop app

The website is a profile manager. The [desktop app](https://github.com/apojidelegraphics/facade/releases) for Mac and Windows adds the social media manager:

- A calendar and a drafts board, with the phone showing how your profile will look after your next posts
- Reminders when it's time to post, with the words ready to copy and the full-size files saved for you
- Saved captions, and different words for each app
- A photo tray: drag any picture straight onto the phone
- A floating phone that stays on top, follows your changes and can be clicked through
- Copies of your pictures in `Pictures/Facade`, and in your Nexus cloud if you turn it on
- A clip editor: layers, transitions, keyframes, color, effects, stickers, green screen, voiceover, beat snapping, eight templates, and an MP4 in every shape you need
- Captions written for you from the talking in your clip. It runs on your computer, after one download
- Hashtag sets for each app, and a folder that adds new photos by itself
- Everything kept as real files on your computer, with seven daily backups

Its code is in `desktop/`. It runs the same `app/` files as the website: `cd desktop && npm install && npm start`.

## Seven apps, one set of photos

<img src="assets/readme/phones.webp" alt="The same profile previewed on Instagram, TikTok, Snapchat, Discord, X, YouTube and Facebook" width="100%">

Every app gets its own name, picture, bio and highlights. Want them to match? Turn on sharing for the ones you pick.

## Fonts, themes and the rest

- **Fonts:** fancy text, symbols, combos and dot art from your photos, plus a maker for your own fonts
- **Themes:** Steel, Y2K, Blackout, Night Drive, Moss, Bone, Bubblegum, Aqua and Grape Soda
- **Grid:** six ways to arrange it, with undo
- **Versions:** save how a profile looks and go back to it later
- **Link page:** all your links on one page with a background, effects, badges, a typing bio and music. Save it as a file, or put it online with a name

## What you can do

<img src="assets/readme/app.webp" alt="The Facade app with the post manager open and a live phone preview" width="100%">

| | |
| --- | --- |
| **Edit by tapping** | Tap anything on the phone to change it |
| **Manage posts** | Pin, archive, reorder, duplicate, or copy a post to another app |
| **See it open** | View any post full screen, the way a visitor would |
| **Plan the details** | Highlights, banners, notes, bios, badges and fancy fonts |
| **Make stories** | Add text, stickers and songs, watch them play, and save them to highlights |
| **Post more than one** | Several photos or a short video in one post |
| **Drag and crop** | Drop a photo right on the phone, then drag or pinch to crop it |
| **Share it** | Send a friend a view-only link that ends when you say |
| **Compare** | Line up all your profiles, or one profile on every app |
| **Save it** | Export one screen or the whole profile as a picture |
| **Pick a skin** | Steel or Y2K, with an optional tint from your photos |

## On your phone

<p align="center"><img src="assets/readme/phone.webp" alt="The Facade home page and app at phone size" width="560"></p>

## Sign in with Nexus

Already have a Nexus '28 account? Use the same email and password, and your profiles and posts sync between your devices. It's optional.

- **Photos stay on your device** unless you turn that off. If you do, they go to a private folder only you can open.
- **Edited in two places?** The newest version wins and the other is kept as a copy.
- **Want out?** You can delete everything Facade saved to your account from the account window.

## Run it yourself

There's no build step.

```bash
git clone https://github.com/apojidelegraphics/facade.git
cd facade
python3 -m http.server
```

Then open http://localhost:8000.

<details>
<summary><b>What's in each file</b></summary>

| Path | What it is |
| --- | --- |
| `index.html`, `assets/home.css`, `assets/home.js` | Home page |
| `app/index.html`, `app/app.js` | The app |
| `app/sync.js` | Nexus sign-in and syncing |
| `app/steel.css` | Steel skin (the default) |
| `app/app.css` | Base layout and the Y2K skin |
| `assets/art.js`, `assets/sound.js` | Background artwork and click sounds, made in code |
| `assets/vendor/` | supabase-js, kept here so no outside scripts load |
| `supabase/facade-v1.1.sql` | The table, photo folder and access rules syncing uses |
| `supabase/facade-v1.3.sql`, `v1.4` | The same for view-only links |

</details>

---

<p align="center">
  <b>Made by Apoji Delegraphics and Studios</b><br>
  <sub>Facade makes mockups. It isn't connected to or endorsed by Instagram, TikTok, Snapchat, Discord, X, YouTube or Facebook.<br>Fonts: Michroma and Barlow (SIL Open Font License). Sync: supabase-js (MIT).</sub>
</p>
