# AEH24 — Digital Security WordPress Theme

A bespoke, English-first, dark-only WordPress theme for Amin Ertebatat Hamoon.

## Design

- Editorial, photography-led visual direction inspired by the strong image composition and restrained storytelling of the supplied references.
- Real-world documentary, infrastructure and architectural photography — no AI-generated cyberpunk artwork.
- Dark charcoal palette with restrained electric-lime accents.
- Large typography, generous spacing and responsive image compositions.
- Mobile navigation and subtle motion with reduced-motion support.
- English content throughout; Persian/RTL is intentionally reserved for a future phase.

## Static prototype (GitHub Pages)

The `docs/` folder holds a static, client-side prototype of the marketing site. It is where we polish the design and interactions quickly. **The goal is still WordPress**: everything proven here gets ported into this theme (see [docs/WORDPRESS-PORT.md](docs/WORDPRESS-PORT.md)).

```
docs/
  index.html              page markup (sections: hero, services, console, terminal, method, report, scope)
  assets/css/site.css     all styles, design tokens at the top (:root)
  assets/js/site.js       globe, scroll-driven laptop, terminal, code rain, scoping brief
  assets/img/hacker.jpg   hero photo (confirm usage rights before production)
  WORDPRESS-PORT.md       how each part maps onto the theme
```

**Preview locally**

```
python3 -m http.server 8000 --directory docs
# open http://localhost:8000
```

**Publish.** Every push to `main` that touches `docs/` runs `.github/workflows/pages.yml`. It checks the JavaScript syntax and the local file references, then deploys `docs/` to GitHub Pages. Pull requests run the checks only. One-time setting: **Settings, Pages, Build and deployment, Source: GitHub Actions.** Progress shows under the **Actions** tab, and the live URL appears on the deploy job.

## Install

1. Download `hamoon-custom-theme.zip` from the latest GitHub Release.
2. In WordPress, go to **Appearance → Themes → Add New → Upload Theme**.
3. Upload the ZIP and activate the theme.
4. Configure the primary navigation and contact details under **Appearance → Customize**.

## Photography

The current homepage uses selected real photography hosted by Unsplash, LaFibre.info, Gcore, Vodafone and other source publishers. The image sources, original reference pages and placements are documented in [IMAGE-SOURCES.md](hamoon-custom-theme/IMAGE-SOURCES.md). Images are remotely hosted and require internet access. Confirm usage rights and replace with approved locally hosted files if required before production.

## Before launch

Confirm all service descriptions, company history, contact information, privacy and legal copy with AEH24. Test the theme against the target WordPress/PHP versions and installed plugins on a staging site.

## Release workflow

A push to a version branch named `v*` or a version tag named `v*` runs PHP syntax checks, builds an installable theme ZIP and publishes a GitHub Release with the ZIP attached.
