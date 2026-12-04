# gayu_bday

## For Chiku, with love

A photo-free romantic birthday surprise made with React, Vite, Tailwind CSS and Framer Motion. The original ambient piano-and-strings soundtrack is synthesized in the browser with the Web Audio API; it uses no recorded or unlicensed music and starts only when the surprise is opened.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`; preview it with `npm run preview`.

## Publish on GitHub Pages

1. Create a **public**, empty GitHub repository (for example, `chiku-birthday`).
2. In this project folder, replace the username and repository name below, then push the source to `main`:

   ```bash
   git init -b main
   git add .
   git commit -m "Create Chiku birthday surprise"
   git remote add origin https://github.com/YOUR-GITHUB-USERNAME/YOUR-REPOSITORY-NAME.git
   git push -u origin main
   ```

3. Install dependencies and publish the built site:

   ```bash
   npm install
   npm run deploy
   ```

   `npm run deploy` builds the site and publishes `dist/` to a `gh-pages` branch. The first run may ask you to authenticate Git with GitHub.
4. In the GitHub repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `gh-pages` and `/(root)`, then save.
5. After the Pages deployment finishes, your site URL will be:

   `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY-NAME/`

   GitHub also displays the published URL in **Settings → Pages**. A live URL cannot be claimed until the site is published to your GitHub repository.
