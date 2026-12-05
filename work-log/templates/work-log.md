# Work log settings

Created by the work-log skill on <date>.

## Storage
- Type: <markdown / google-doc / notion / claude-doc / api / other>
- Location: <file path or link>
- View link to give the user: <link or path>

<!-- For type: api -->
- Base URL: <https://...>
- Read: <GET /path (formats)>
- Add: <POST /path (single object or array? limits?)>
- Edit: <PATCH /path/<id> (conflict check field?)>
- Delete: <endpoint, or "not supported: edit link is <url pattern>">
- Auth: <Bearer token / header name>
- Token file: <~/.config/<service>/token> (mode 600; never print it)
- New token from: <where in the app the user creates one>
- Entry shape: <field: type, required?, limits>

<!-- For type: other -->
- How to read: <steps>
- How to write: <steps>

## Entry fields
<date, endDate, tag, title, org, description, result, link, skills, pinned>

## Tags
<Shipped, MVP, Prototype, Review, Feedback, Learning, Community, Recognition>

## Organisations
- Write as: <"Acme Corp", "Personal", ...>
- Anonymise clients: <yes / no>

## Workflow
- Confirm before saving: <always / only for non-trivial entries / never>
- Reminder: <for example Fridays, or none>

## Backfill sources
<!-- Only what the user named. One block per source; "manual only" if none. -->
- <Source name>
  - Tool: <gh CLI / Jira connector / export file / paste>
  - Counts as my work: <orgs, repos, projects, boards, folders>
  - Pull: <merged PRs and reviews / closed tickets / completed tasks / ...>
  - Leave out: <...>
- Don't trust: <...>
