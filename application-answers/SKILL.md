---
name: application-answers
description: Draft and polish answers to job application questions ("describe a project you're proud of", "why this company?", "tell us about a challenge", cover-letter paragraphs, "anything else?"). Picks the best story from the user's story bank, checks claims against real sources, and fits word limits. Owns the story bank (~/.claude/skill-config/stories.md) and builds it on first use. Use whenever the user pastes an application question or a draft answer to improve, even if they don't say "application".
---

# Application answers

## First run

This skill owns `~/.claude/skill-config/stories.md`. Follow `../SETUP.md`. If it's missing, build a starter bank:

1. Read what already exists: `profile.md`, their resumes, their work log (`work-log.md` says where), their portfolio, and any past application answers they paste.
2. Draft 4–6 candidate stories from those sources, each covering a different kind of question (a project they're proud of, a hard problem, a conflict or disagreement, a mistake and what they learned, leading or helping others, working with users). Use the layout in `templates/stories.md`.
3. Ask them, in one message, to confirm or correct each story and fill the gaps you mark (missing numbers, their exact part, what they learned). Ask whether there's a story you missed that they always tell.
4. Save only what they confirmed. If they'd rather skip, create the file with the empty template and fill stories as questions come up.

## Drafting an answer

1. **Get the question and the role.** Note the company, the role and any word or character limit. Background is in `~/.claude/skill-config/profile.md`.
2. **Pick the story.** Read `~/.claude/skill-config/stories.md` and choose the story that best answers *this* question for *this* role. Say in two or three lines which story you picked and why, and name the runner-up.
3. **Check the facts.** Only use claims from `stories.md`, their resumes, the work log, or a source you can check (for example a public repo). If the company could look something up (a public repo, a published site), make the answer match it. Never invent numbers, team sizes or outcomes; if a number would help, ask for it.
4. **Draft in their voice.** Match the tone of the approved versions in `stories.md`, if there are any. Then:
   - First person, plain and warm. Short sentences.
   - Start with the answer, not a preamble ("The project I'm most proud of is...").
   - Problem, what they did and why, result, what they learned. Be honest about what didn't work out; owning it reads better than spinning it.
   - No AI-sounding phrases ("passionate about leveraging", "I thrive in", "in today's fast-paced world").
   - Don't blame people or management.
   - Fit the limit. Say what you'd cut first if it's over.
5. **Show the draft** in a plain code block so it's easy to paste. Under it, list anything to check (framing you filled in, numbers to add).
6. **When they edit a draft**, list each fix in one line with the reason (typos, run-on sentences, repeated words, vague impact claims).
7. **Learn from the final.** When they paste what they submitted, add it to `stories.md` under that story as an approved version (date, company, question). Update the story's facts if they changed. Say in one line what you saved.
