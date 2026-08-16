# Wangsa Maju Condo microsite

This repository contains a plain static website. It does not require npm, a framework build, a database or a server process. GitHub Pages can publish it directly from the repository root.

## Before publishing

1. Open `assets/js/site-config.js` and set `formEndpoint` to a public form-processing endpoint that accepts `POST` requests with `FormData`.
2. Review `privacy-policy.html` and `terms-and-conditions.html`, then add the official project owner and contact details required for the launch jurisdiction.
3. Do not place a private API key or secret in any HTML or JavaScript file. Browser files and GitHub Pages content are public.
4. Optionally add absolute `og:url` and `og:image` metadata to `index.html` after the final domain is known.

The site remains deployable when `formEndpoint` is empty, but the form will show a clear configuration message and will not transmit personal data.

## Verify locally

Run the built-in check from the repository root:

```bash
node scripts/check-site.mjs
```

Preview the website with any static server. One simple option is:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Upload through the GitHub website

1. Create a new empty repository, for example `wangsa-maju-condo`. Do not initialise it with another README, `.gitignore` or licence.
2. Extract the deployment ZIP on your computer.
3. In the empty repository, choose **Add file**, then **Upload files**.
4. Upload the extracted contents so that `index.html` sits directly at the repository root. Do not upload only the ZIP and do not place the website inside an extra folder.
5. Commit the files to the `main` branch.
6. Open **Settings**, choose **Pages**, then set **Source** to **GitHub Actions**.
7. Open the **Actions** tab and wait for **Deploy static site to GitHub Pages** to finish successfully.
8. Return to **Settings**, then **Pages**, and choose **Visit site**.

The included `.github/workflows/deploy-pages.yml` automatically republishes the website after every push to `main`.

## Upload with Git commands

Create an empty repository on GitHub first, then run these commands inside the extracted project directory:

```bash
git init -b main
git add .
git commit -m "Initial Wangsa Maju Condo website"
git remote add origin https://github.com/USERNAME/wangsa-maju-condo.git
git push -u origin main
```

Replace `USERNAME` with the GitHub account or organisation name. After the push, enable **Settings**, **Pages**, **GitHub Actions** as described above.

## Other static hosts

For Netlify, Cloudflare Pages or Vercel, import the same GitHub repository as a static site. Use no build command and publish the repository root. The `_redirects` file remains available for platforms that support it.
