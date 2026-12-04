# gayu_bday

## For Chiku, with love

A photo-free romantic birthday surprise made with React, Vite, Tailwind CSS and Framer Motion. The original ambient piano-and-strings soundtrack is synthesized in the browser with the Web Audio API; it uses no recorded or unlicensed music and starts only when the surprise is opened.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`; preview it with `npm run preview`.

## Push future website changes

This project is connected to `https://github.com/MayankFullStackDev/gayu_bday.git` on `main`. Fetch before adding and pushing updates:

```bash
git pull --ff-only origin main
git add .
git commit -m "Update Chiku Birthday Surprise Website"
git push -u origin main
```

## GitHub Pages

To publish the built site, run:

```bash
npm run deploy
```

Then open the repository's **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `gh-pages` and `/(root)`, then save. Once the deployment completes, the site URL is:

`https://mayankfullstackdev.github.io/gayu_bday/`
