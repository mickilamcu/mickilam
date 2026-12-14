# Micki Lam | Journalism Portfolio

A static journalism portfolio with a home edition, featured reporting, a full archive, profile pages and individual stories. Node.js 22 or newer runs the build and preview. There are no packages to install.

## Develop and preview

```sh
npm run build
npm run preview
```

Open http://127.0.0.1:4173. Rebuild after editing. The preview server serves the latest build on refresh. The same commands can run directly as `node src/build.mjs` and `node src/preview.mjs`.

- `index.html` is the shared HTML template. `src/pages.mjs` contains the About and Contact copy. The home introduction is in `src/build.mjs`.
- Each published story has a JSON file in `content/stories/`. Add its slug to `content/story-order.json`. The order controls placement on the homepage and Featured. All Works sorts by publication date, newest first. For updates, edit the story file. To remove a story, remove its file and its slug.
- A story with a `pub` appears in Featured. Set `url` to link cards to the publisher. Stories without a publisher URL open their local article page, built from the `p` array. Use `H:` for a subheading, `Q:` for a quote, or `IMG:path|caption` and `AUDIO:path|caption` for embedded media.
- Keep shared media in `assets/`. Story photos stored in `src/Story Images/` can be referenced as `assets/story-images/<folder>/<filename>` in the `img` field or an `IMG:` entry. The build copies referenced photos into `dist/`. Use `alt` and `cap` for lead photo descriptions and credits.
- `content/drafts/` retains the earlier recreation membership draft. The published version is in `content/stories/ottawa-fitness-memberships.json`.

## Deploy to your domain

Build the site and publish the **contents of `dist/`** to a static host that serves directory indexes. For a Git-based host, set the build command to `npm run build` and the publish directory to `dist`. Add your domain in the host dashboard, follow its DNS instructions and enable HTTPS. No application server is required.

Replace the inherited email, social URLs, biography and image placeholders with your own before publishing. The build preserves the outlet URLs supplied in the original portfolio.
