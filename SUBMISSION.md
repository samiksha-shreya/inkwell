# Submission: Inkwell

**Candidate:** Samiksha Shreya
**Live app:** https://inkwell-docs-nine.vercel.app
**Source:** https://github.com/samiksha-shreya/inkwell
**Walkthrough video:** link in `VIDEO_URL.txt`

## Test accounts

Choose **Open the demo** on the landing page to look around without an account, or create your own. To review sharing, use these accounts in two browser windows. The password for all of them is `inkwell-review`.

| Account | Access |
| --- | --- |
| alice | Owns "Q1 launch plan" |
| ben | Can edit it |
| priya | Can view it |
| sam | No access until Alice shares it |

## What's included

| Item | Where |
| --- | --- |
| Source code | `inkwell-source.zip` in the Drive folder, and the GitHub repository |
| Setup and run instructions | `README.md` |
| Architecture note | `docs/ARCHITECTURE.md` |
| AI workflow note | `docs/AI_WORKFLOW.md` |
| Automated tests | `tests/integration/` and `tests/e2e/` (browser) |
| Screenshots, light and dark | `screenshots/` in the Drive folder, and the [inkwell-assets](https://github.com/samiksha-shreya/inkwell-assets) repository |
| Sample files to import | `docs/samples/` |
| Walkthrough video link | `VIDEO_URL.txt` |
| Issue log | [GitHub Issues](https://github.com/samiksha-shreya/inkwell/issues?q=is%3Aissue) |

## Working end to end

- A landing page with a live editor, and a demo workspace that needs no account
- Accounts with a username and password
- Create, rename, edit, autosave, reopen and delete documents
- Rich text, tables, checklists, fonts, colours, alignment and images
- Import of `.txt`, `.md` and `.docx`, and attachments of any type
- Sharing as owner, editor or viewer, with owned and shared documents clearly separated
- Comments with replies and resolve
- Other people's edits appear within about 4 seconds, with a clear choice when two saves collide
- Version history with restore, and export to Markdown and PDF

## Incomplete

- Two people typing at the same moment get a choice between versions, not a merge.
- You can share only with people who already have an account. There are no invitations.
- A forgotten password can't be reset, because the app doesn't ask for an email address.
- There are no rate limits, and the documents list isn't paginated.

## Next 2–4 hours

1. Simultaneous editing with Yjs
2. Optional email addresses, for password reset and invitations
3. Rate limits, pagination and a size check on unzipped Word files
