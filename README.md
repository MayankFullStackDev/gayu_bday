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

The production build is published on the `gh-pages` branch. To serve it:

1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select the `gh-pages` branch and `/(root)`, then save.
4. Wait for the deployment. The site URL is:

   `https://mayankfullstackdev.github.io/gayu_bday/`

Choose `gh-pages`, not `main`: the main branch contains the React/Vite source, while `gh-pages` contains the built static files. For future site updates, rebuild with `npm run build` and publish the generated `dist/` contents to `gh-pages` with a normal commit and push; do not force-push.
