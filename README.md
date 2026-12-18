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
- The downloadable PDF is the existing file and has not been regenerated from the updated website content.
- Familjen Grotesk is embedded locally in `assets/font.css`. Its license is included in `assets/OFL.txt`. IBM Plex Sans Arabic is also stored locally with its license in `assets/IBM-Plex-OFL.txt`.

## Deployment

The site uses GitHub Pages with the existing custom domain in `CNAME`. No build step or backend is required. Changes must be committed and pushed separately to publish them.

Contact links open email, phone, GitHub, or LinkedIn directly. Email copying uses the browser clipboard on HTTPS or localhost, with an explanatory fallback when access is unavailable.
