# Eyetell client preview

Static customer-review website for RicoHendriks, published through GitHub Pages after setup.

## Updating

Commit the current preview files under `public/` to `main`. GitHub Actions validates that every HTML page remains noindex and publishes that folder. Local workspace edits need to be synced and committed before they appear online.

## Preview controls

- Every HTML page has noindex, nofollow, nosnippet and noimageindex metadata.
- Search sitemaps and production structured data are omitted from the preview.
- Navigation and media use the `/Eyetell/` Pages project prefix.
- `public/robots.txt` requests crawler exclusion. Standard robots.txt rules must also be placed at the host root to govern a project subpath. The project-level file alone is not an effective host-root robots policy.
- `deployment/robots-host-root.txt` contains the narrowly scoped host-root rule for this project. Preserve any unrelated existing root rules when applying it.
- GitHub Pages does not support arbitrary X-Robots-Tag response headers through `_headers` or `.htaccess`.

Rico explicitly chose a public review link with crawler instructions instead of authenticated hosting. These instructions are requests, not access control, and cannot prevent non-compliant crawlers, copying or link sharing.

Only the website output is included. Personal prompts, feedback documents, credentials, local backups and unrelated workspace files are excluded. The final production SEO build is separate and must not inherit preview noindex rules.
