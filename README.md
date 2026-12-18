# Abdulbari Mulla — Portfolio

A bilingual Arabic and English portfolio, built with HTML, CSS and vanilla JavaScript. Arabic is the default. Visitors can switch languages, and their choice is saved locally. Public content was revised against the owner's career profile dated 8 December 2026, with learning, AI-assisted scripting, and project roles stated explicitly.

## Preview

Run `python -m http.server 8080 --bind 127.0.0.1` from this directory and open `http://127.0.0.1:8080`.

## Content and assets

- `index.html` contains the Arabic content and English translations in `data-en` attributes.
- `script.js` handles language switching, mobile navigation, project details, and email copying.
- `style.css` includes responsive layouts, keyboard focus styles, reduced motion, and print styles.
- `motion.js` and `motion.css` add a GSAP hero sequence, ScrollTrigger reveals and desktop artwork parallax, an animated upload workflow, button feedback, and a scroll progress line. Artwork loops pause off-screen and while the document is hidden.
- The header has an animation toggle. The setting persists locally, and operating-system reduced-motion settings take priority. Native scrolling and keyboard interactions remain available.
- GSAP and ScrollTrigger 3.15.1 are vendored locally in `assets/vendor`. Their original copyright and license headers are retained. GSAP's license is at https://gsap.com/standard-license.
- `assets/abdulbari.jpg` is the owner-supplied portrait stored locally.
- Project graphics are illustrative concepts, labeled in both languages. They are not screenshots of the applications.
- The CV remains available as `Abdulbari_Mulla_CV.pdf`.
- The downloadable PDF is the owner-supplied file, uploaded exactly as provided without rewriting or regenerating it.
- Familjen Grotesk is embedded locally in `assets/font.css`. Its license is included in `assets/OFL.txt`. IBM Plex Sans Arabic is also stored locally with its license in `assets/IBM-Plex-OFL.txt`.

## Deployment

The site uses GitHub Pages with the existing custom domain in `CNAME`. Pushing to `main` runs `.github/workflows/pages.yml`, which tests and builds the static site, then publishes `_site`.

`node scripts/build.mjs` builds a local release. Preview `_site` to exercise the production cache behavior. No package installation is required. For the connected host that serves repository-root files, run `node scripts/build.mjs --write-source` before committing public content changes. This updates the root HTML, font stylesheet links, and release manifest alongside the Pages artifact. The GitHub workflow has read-only access to repository contents.

The build appends a content fingerprint to local stylesheet, script, image, font, favicon, and PDF URLs. A changed asset therefore gets a new request URL. `version.json` identifies the release. `freshness.js` checks it with `cache: 'no-store'` on page load, page restoration, and visible visits, at most once per minute. A newer release is loaded using a versioned page URL, retaining the current query parameters and section. Offline or failed checks leave the page usable. Older edge responses and repeated refreshes to the same release are ignored.

An old HTML page from before this mechanism cannot run the version checker. Opening the new versioned site URL once bypasses that saved page. Server cache headers remain controlled by the hosting service.

Contact links open email, phone, GitHub, or LinkedIn directly. Email copying uses the browser clipboard on HTTPS or localhost, with an explanatory fallback when access is unavailable.
