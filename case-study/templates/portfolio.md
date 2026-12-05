# Portfolio settings

Created by the case-study skill on <date>.

## Where
- Type: <repo / Webflow / Framer / Notion / PDF / ...>
- Repo path: <~/code/my-site>
- Live URL: <https://...>
- Case study URL pattern: <https://.../work/<id-or-slug>>

## Entries
- Stored in: <src/data/work.js / content/work/<slug>.md / CMS collection>
- Id or slug rule: <highest numeric id + 1 / lowercase-hyphenated title>
- Order: <array order / date field / weight field>
- Entry types: <case-study, project, design ...>
- Example entry (copied from the site):

```
<one real case study entry>
```

## Images
- Folder: <public/assets/work/<slug>/>
- Naming: <<slug>.webp, <slug>-<what-it-shows>.webp>
- Format and size: <WebP q82, max 2000px, < 400 KB>
- Convert with: <cwebp -q 82 in.png -o out.webp; sips -Z 2000 to resize (macOS)>

## Commands
- Build: <npm run build>
- Dev server: <npm start → http://localhost:3000/...>
- Deploy (never without asking): <npm run deploy>

## Write-up
- Default sections: <The problem, Process, Outcome, What I learned>

## Git
- Branch pattern: <case-study/<slug>>
- May commit: <ask first / yes>
