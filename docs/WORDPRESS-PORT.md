# Porting the prototype to the WordPress theme

The static site in this folder is a design and interaction prototype. Production is the WordPress theme in `hamoon-custom-theme/`. This file lists what moves where, and what must change on the way.

## Status

The prototype is plain HTML, CSS and JavaScript with no build step, so most of it can be lifted into the theme unchanged. Nothing here is wired to WordPress yet.

## Assets

| Prototype | Theme |
| --- | --- |
| `assets/css/site.css` | `hamoon-custom-theme/assets/css/site.css`, loaded with `wp_enqueue_style()` and `filemtime()` as the version |
| `assets/js/site.js` | `hamoon-custom-theme/assets/js/site.js`, loaded in the footer with `wp_enqueue_script()` and the `defer` strategy |
| `assets/img/hacker.jpg` | theme `assets/img/`, or the Media Library once the final photo is chosen |
| Google Fonts `<link>` in `index.html` | self-hosted `.woff2` files enqueued from the theme (privacy, speed, no third-party request) |

The script finds everything by element `id` and has no framework dependency, so it keeps working as long as the ids survive the port.

## Sections to template parts

| Section (`id`) | Suggested template part | Content source |
| --- | --- | --- |
| header | `header.php` | `wp_nav_menu()` for the links, Customizer for the button |
| `hero` | `template-parts/hero.php` | Customizer or block fields for headline, lead text, buttons. The globe is markup plus script |
| `services` | `template-parts/services.php` | A `service` custom post type, or a repeater field |
| `console` | `template-parts/console-reel.php` | Static markup. The dashboard figures are sample data and should stay non-editable |
| `terminal` | `template-parts/terminal.php` | Static. Commands and output live in `site.js` |
| `method` | `template-parts/method.php` | An ordered list, editable as a block pattern |
| `report` | `template-parts/report.php` | Static sample finding |
| `scope` | `template-parts/scope-brief.php` | Needs real form handling, see below |

Keep the section order in `front-page.php`.

## Things that must change for production

1. **Scoping brief.** It only copies text to the clipboard today and removes the inline `onsubmit="return false"`. In WordPress, post it to `admin-post.php` with a nonce, validate and sanitize on the server, then send with `wp_mail()` or hand it to a form plugin. Add spam protection.
2. **Fonts.** Replace the Google Fonts link with local font files.
3. **Photo.** `hacker.jpg` was supplied as a placeholder. Confirm the rights or replace it. The theme README asks for real photography; a generated or stock image has to meet that bar too.
4. **Copy.** The brand name "Digital Security", all headings and every sample figure are placeholders. Company details, contact information, privacy and legal text must come from AEH24.
5. **Claims.** Do not ship the sample dashboard numbers or "free retest" style promises unless AEH24 confirms them.
6. **Design direction.** The theme README describes an editorial, photography-led look with lime accents. The prototype is a cyan, cinematic, interactive look. Decide which direction wins, or port the prototype as a separate template and style.
7. **Performance.** The globe, code rain and server-hall canvases pause when off screen. Re-check on the staging site with real hosting, caching and plugins active.
8. **Accessibility.** The prototype respects `prefers-reduced-motion`. Keep that, and keep visible focus styles and the labelled controls.

## Suggested order

1. Copy `site.css` and `site.js` into the theme and enqueue them.
2. Split `index.html` into the template parts above and load them from `front-page.php`.
3. Replace placeholder copy with Customizer or block-editor fields.
4. Build the scoping form handler.
5. Test on a staging WordPress site, then release with the existing release workflow.

## Keeping both in step

Make design changes in `docs/` first, review them on GitHub Pages, then port the finished change. Note each ported change in the pull request so the theme and the prototype do not drift apart.
