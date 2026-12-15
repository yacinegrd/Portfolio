# My portfolio website

[Visit](https://yacineguerandi.netlify.app).

Svelte + Vite, hosted on Netlify. Projects live in `src/data/projects.json` and are
baked into the page at build time, so visitors never wait on a database.

## Admin

`/admin` edits the project list. Saving commits `src/data/projects.json` (and any
uploaded cover in `public/work/`) to GitHub through a Netlify Function. Netlify then
rebuilds the site, which takes about a minute. Every save is a commit, so git history is
the undo button.

### Setup (once)

1. Create a GitHub fine-grained token: Settings → Developer settings → Fine-grained
   tokens. Repository access: only this repo. Permissions: **Contents: Read and write**.
   Nothing else.
2. Make a password hash locally:
   ```sh
   npm install
   node scripts/hash-password.mjs "a long password"
   ```
3. Make a session secret: `openssl rand -base64 48`
4. In Netlify → Site configuration → Environment variables, add:

   | Name | Value |
   | --- | --- |
   | `ADMIN_PASSWORD_HASH` | output of step 2 |
   | `SESSION_SECRET` | output of step 3 |
   | `GITHUB_TOKEN` | token from step 1 |
   | `GITHUB_REPO` | `yacinegrd/Portfolio` |
   | `GITHUB_BRANCH` | `main` |

5. Redeploy.

### How it stays safe

- The GitHub token only exists in Netlify's environment. The browser never sees it.
- The password is stored as a bcrypt hash, never in plain text.
- Sign-in sets a signed, HttpOnly, Secure, SameSite=Strict cookie that expires after 8 hours.
- Write requests must come from the site's own origin. Login attempts are slowed and capped.
- The functions validate every field and only write `src/data/projects.json` and images
  under `public/work/` (PNG, JPG or WebP, checked by file signature, under 2 MB).

## Develop

```sh
npm install
npm run dev          # site only
npx netlify dev      # site + admin functions (needs the env vars in a local .env)
```
