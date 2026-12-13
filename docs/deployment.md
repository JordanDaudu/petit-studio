# GitHub Pages deployment

The project runs on the free GitHub-provided project-site URL. Public repositories are eligible for Pages on GitHub Free. The host provides HTTPS and static files. All creative features operate in the browser.

## Existing Petit Studio repository

```sh
git clone https://github.com/JordanDaudu/petit-studio.git
cd petit-studio
git switch main
git pull --ff-only
```

From the supplied full repository archive, extract the folder and run `git status -sb` and `git remote -v`. The archive includes origin and history. To publish subsequent local commits, use `git push -u origin main`. Authenticate with a GitHub account that has write permission.

## New repository or fork

1. Create an empty public repository named `petit-studio` without adding a README or license. A fork already has the project history.
2. In an existing local checkout, add an origin if one is absent. If origin already exists and you intend to publish to another repository, use `git remote set-url origin` with its URL.
3. Select **Settings → Pages → Build and deployment → Source → GitHub Actions**. Enable Actions for the repository.
4. Push main. Under **Actions → Studio checks**, follow the verification job and the Pages deployment. To run again, use **Run workflow** on main.
5. Open the URL reported by the deployment environment, normally `https://OWNER.github.io/petit-studio/`.

```sh
git remote add origin https://github.com/OWNER/petit-studio.git
git push -u origin main
```

The CI workflow installs pinned dependencies, runs checks, builds production output and tests it using Playwright. It uploads the same verified `dist` tree. Its deployment job calls the reusable Pages workflow with scoped OIDC and Pages permissions.

## Rehearse or change the deployment path

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
```

Open `http://127.0.0.1:4173/petit-studio/`. A different repository name needs a matching Vite base such as `PAGES_BASE=/my-studio/ pnpm build` and corresponding preview/E2E paths. Navigation and sharing use hash routes. Keep the trailing slash. The manifest and worker are scoped to the deployed folder.

## Updates and releases

### Private visit counts

On the GoatCounter site, restrict dashboard access to logged-in users, keep the public visitor count disabled, and grant access only to the owner. In GitHub under **Settings → Secrets and variables → Actions → Variables**, set `GOATCOUNTER_SITE` to the account name from `https://ACCOUNT.goatcounter.com`. The application uses the public count endpoint without a dashboard password or API key.

Run **Studio checks** on main to publish the setting. Removing the variable and redeploying disables counting. Only online visits to the official Petit Studio Pages URL are counted. Opening a tab within the editor does not add a visit. [GoatCounter settings](https://www.goatcounter.com/help/start)

### Publishing a release

Commit and push tested updates to main. Wait for Studio checks and the Pages environment, then verify a clean online visit, hash-route refresh and offline reload. After updating the version, changelog and notices, check a clean worktree, passing CI and the actual public site. Create an annotated release tag and push that tag explicitly. Publish a new version when changes warrant one. Leave prior tags intact.

If Pages returns 404, check the source setting, project path and deployment status. If assets return 404, compare their base paths to the repository name. A waiting service worker lets existing work finish. Use the offered save-and-refresh action or close old tabs and reopen. Export your library before clearing browser site data.

[GitHub Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Publishing with Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
