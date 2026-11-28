# Bravana — Company Profile Website

Futuristic, dark-mode, scroll-animated landing page for the Bravana digital agency.

## Stack
- HTML5 + Tailwind CSS (CDN) + custom CSS
- GSAP + ScrollTrigger (scroll animations), Lenis (smooth scroll)
- Poppins (Google Fonts) — the only typeface
- Phosphor Icons (CDN)

## Run
No build step. Open `index.html` in a browser, or serve locally:

    npx serve .
    # or
    python3 -m http.server 8080

(Internet connection required for CDN libraries/fonts.)

## Structure
    index.html      12 sections: Hero, Intro, Creativity, Work, Help, Clients,
                    About, Video, Why us, Quote, Contact, Footer
    css/style.css   Design tokens, components, cursor, effects
    js/main.js      Preloader, Lenis, ScrollTrigger reveals, custom cursor,
                    magnetic buttons, mouse-reactive glow, video modal, form

## Customize
- Colors: CSS variables at top of `css/style.css` and `tailwind.config` in `index.html`.
- Showreel: set `data-src="your-video.mp4"` on `<video id="reel">` in `index.html`.
- Portfolio images: replace the `.art` divs in the Work section with `<img class="art" ...>`.
- Contact form: wire the TODO in `js/main.js` (section 11) to your endpoint.
- Copy, names and contact details are placeholders.

Respects `prefers-reduced-motion` and disables the custom cursor on touch devices.
