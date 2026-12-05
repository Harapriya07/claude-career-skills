---
name: job-hunt
description: Find, assess and track jobs that fit the user's profile (target roles, level, location, visa or remote needs, pay floor). Use whenever the user asks to find jobs, asks "would this fit me?" or "do I have a chance?" about a job link, wants roles ranked by pay (optionally after cost of living), asks which resume to use, wants a resume tailored to a role, or wants roles added to their job tracker. Owns the shared job-search profile (~/.claude/skill-config/profile.md) and runs a short setup interview on first use. For written answers to application questions, use application-answers; to fill out an application form in Chrome, use apply-to-job.
---

# Job hunt

## First run

This skill owns `~/.claude/skill-config/profile.md`, which most other career skills read. Follow `../SETUP.md`. If the file is missing, run setup before anything else.

**Start by asking for sources, not answers.** Ask the user to point you at their resume(s) (a file path, a Google Drive folder, a URL) and, if they like, their LinkedIn profile or portfolio. Read them and pre-fill the Background section yourself. Then ask only what the sources don't tell you, in at most two rounds:

Round 1, the kind of job (use AskUserQuestion for the choices):
1. **Target roles:** which job titles or families (for example frontend engineer, product designer, data analyst). More than one is fine.
2. **Level:** intern / junior / mid / senior / lead, or a range.
3. **Where:** where they live now, and which of these they're open to: remote from where they live, hybrid or on-site locally, relocating (which countries or cities).
4. **Work authorisation:** for each place they'd work, do they already have the right to work there, or would they need visa sponsorship? (Citizenship or residency only as far as it decides this. Don't ask for more personal detail than that.)
5. **Must-haves and dealbreakers:** for example salary floor (with currency), contract vs permanent, company size, industries to target or avoid, language requirements, start date.

Round 2, how to run the search:
6. **How to rank roles:** by gross salary, by pay after tax and cost of living ("what's left each month"), by fit, or by something else.
7. **Resumes:** which resume variants they have and when to use each (pre-fill from what you found, and confirm). Where do tailored copies go, and how should they be named?
8. **Tracking:** where to log roles: a Google Doc or Sheet (link), Notion, a local Markdown/CSV file, Todoist (which project and sections), JobWize or another tracker, or nowhere. Which columns or fields they want.
9. **Anything else** you should always or never do (for example "never apply to agencies", "always check Glassdoor", "skip roles needing a driving licence").

Write the answers into `~/.claude/skill-config/profile.md` using `templates/profile.md`, show a short summary, then continue with what they asked for.

Keep the profile current: when they get a new job, add a resume or change what they want, update the file and say so in one line.

## Finding roles
1. Search for roles that match the profile's target roles, level and industries.
2. Keep only roles that meet the profile's location and work-authorisation needs. Typical filters:
   - If they need sponsorship somewhere: the posting says it offers visa sponsorship or relocation support, or it's in a country where they can get a visa themselves (see the Visa notes in the profile).
   - If they want remote: the role is remote **and** open to where they live (not "remote, US only").
   - The salary, if listed, meets their floor.
3. Read every posting yourself before listing it. Check the location rules, visa wording and level. Never list a role from a search snippet alone, and drop roles that are closed.

## Assessing a role ("would this fit me?")
Give a straight answer first: **Yes / Partly / Long shot**, then:
- **What the role is:** title, team, city, remote/hybrid/on-site, and what the work actually is.
- **Where you match:** a table of "They want" against "What you have", using real items from their resumes and profile.
- **Gaps:** what's missing and whether it's a dealbreaker. Be honest about years-of-experience gaps and senior titles.
- **Practical side:** location and visa/relocation wording (quote it), language needs, salary if listed.
- **Chance:** a realistic read on whether they'd get an interview, and what would raise it.

## Ranking
Rank the way the profile says. If they rank by pay after cost of living, for each role estimate:
- Gross salary (from the posting, or a sourced estimate marked as an estimate).
- Rough take-home after tax, noting any expat tax breaks that apply.
- Monthly cost of living for one person living comfortably (or their household, if the profile says), using the profile's idea of "comfortable".
- What's left each month, compared with their current situation.
Cite sources and say when figures are estimates.

## Picking and tailoring a resume
- Pick the resume from the profile that best fits the role and say why in one line.
- To tailor: make a **copy** of the closest resume (never edit the originals), stored and named the way the profile says. Reorder and reword bullets to match the posting's language. Never invent experience, numbers or skills; ask if a number is missing. Follow any resume house rules in the profile.
- For Google Docs, use the google-workspace skill if it's installed.

## Tracking
Add roles to the tracker named in the profile, with the fields it lists. A sensible default:
| Role | Company | Location / remote | Visa / relocation | Link | Resume to use | Fit | Pay |
Don't duplicate a role that's already tracked; update it instead. If the tracker has notes on visa routes or cost of living, keep them current when you learn something new.

## Output
Lead with the answer. Use tables for lists of roles. Plain, short sentences.
