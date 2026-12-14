# AI workflow note

## Tools and how they were used

**Claude Code (Claude Opus 5.5)** wrote most of the code, tests and first drafts of these documents. I set the goals and constraints, approved the accounts and services, and steered the work as it went. My main directions were: keep the architecture simple, keep the interface modern and easy to grasp, support light and dark themes, split the work into small documented pull requests, keep an issue log in GitHub, and finish with an independent QA review. After trying the first version I rejected two of its choices: demo accounts instead of real sign-up, and leaving out images and attachments. Both were then built, along with tables, checklists and comments. I also chose usernames over email sign-up, had the repository restructured, and asked for the landing page, demo workspace and sign-in redesign after finding the first versions too plain.

**A separate Claude agent acted as QA.** It reviewed the app twice without having written it, and reported problems for fixing.

**Playwright** drove the real app in a browser and took the screenshots.

## Where AI sped things up most

- Repetitive work across layers: route handlers, the toolbar, the share dialog and the test matrix of roles against actions
- Looking up unfamiliar APIs, such as Tiptap 3 and a new Next.js 16 release, whose bundled docs were read before writing code
- Setup and deployment: Vercel, Neon and the GitHub repository

## AI output that was wrong, changed or rejected

Each bug is in the [issue log](https://github.com/samiksha-shreya/inkwell/issues?q=is%3Aissue) with its cause and fix.

- **Opening a document saved it.** A generated effect triggered autosave on load, so a second person got a false conflict. The browser test caught it.
- **Creating a document returned 500.** The generated route wrapper assumed every route has URL parameters. Found in the first manual request.
- **The version history preview was blank.** A second editor instance rendered nothing. It was replaced with simpler schema-based HTML.
- **Layout problems** in the share form, the search box and the conflict banner were found by looking at screenshots.
- **An over-detailed architecture diagram** was cut down to the three parts that matter.
- **Demo accounts with no passwords.** The brief allowed mock sign-in, but it made the app feel like a mock-up. I asked for real accounts.
- **Inserting a second image replaced the first.** The browser test caught it.
- **Table controls pushed the page down,** so a double-click could select the wrong word. Found in a screenshot.
- **Table edits arrived scrambled in other people's windows.** The generated sync code replaced only the changed part of a document, which can rearrange a table. The QA agent found it, and a browser test now covers it.
- **Character-level co-editing was left out.** It needs a WebSocket service, which is more than this scope justifies. Version-checked saves with a visible conflict choice are simpler and fully testable.

## How the result was checked

- **Correctness:** integration tests run against a real in-memory Postgres, not mocks. They cover each role against each action, stale saves, two simultaneous saves, history, files, comments, and import and export.
- **End to end:** browser tests with separate signed-in accounts, run locally, with the main ones also run against the live site
- **UX:** screenshots of every screen in both themes and at phone width
- **Reliability:** strict TypeScript, ESLint, and the QA review described above
