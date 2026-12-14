/** The documents in a demo workspace. The landing page shows the same ones. */
export interface DemoDocument {
  title: string;
  /** "maya" owns the documents that have been shared with the visitor. */
  owner: "guest" | "maya";
  /** The other person's role. */
  role: "viewer" | "editor" | null;
  hoursAgo: number;
  markdown: string;
  comment?: { quote: string; body: string; reply: string };
}

export const DEMO_DOCUMENTS: DemoDocument[] = [
  {
    title: "Spring launch plan", owner: "guest", role: "editor", hoursAgo: 1,
    comment: { quote: "18 March", body: "Is this fixed? The printers need ten days.", reply: "Fixed. Contract is signed." },
    markdown: `# Spring launch plan

The new reading app goes out on **18 March**. This page is the plan of record.

| Work | Owner | Due |
| --- | --- | --- |
| App store listing | Maya | 4 March |
| Press kit | You | 9 March |
| Support articles | Maya | 12 March |

## Before launch

- [x] Agree the price
- [x] Book the photographer
- [ ] Test on an older phone
- [ ] Write the release note`,
  },
  {
    title: "Homepage copy", owner: "maya", role: "editor", hoursAgo: 5,
    markdown: `# Homepage copy

> Read more of what you save.

## Headline options

1. A quiet place for long articles
2. Your reading list, finished
3. Save it. *Actually* read it.

Option 3 tested best with the Tuesday group. The other two sounded like everyone else.`,
  },
  {
    title: "Customer interviews", owner: "guest", role: null, hoursAgo: 26,
    markdown: `# Customer interviews

Six calls, 30 minutes each.

## What came up more than once

- People save articles on a phone and read on a laptop
- **Four of six** had over 200 unread items
- Nobody wanted recommendations

## Quote to keep

> I don't need more things to read. I need to feel okay about the ones I have.`,
  },
  {
    title: "Studio handbook", owner: "maya", role: "viewer", hoursAgo: 74,
    markdown: `# Studio handbook

How we work, in one page.

## Meetings

Mondays for planning, Thursdays for showing work. Nothing else is recurring.

## Writing things down

Decisions go in a document, not a chat. If it took more than ten minutes to agree, write two lines about why.`,
  },
  {
    title: "Lisbon trip", owner: "guest", role: null, hoursAgo: 120,
    markdown: `# Lisbon trip

| Day | Plan |
| --- | --- |
| Friday | Land 14:20, dinner in Graça |
| Saturday | Tile museum, then the ferry |
| Sunday | Market, flight at 19:05 |

## To pack

- [x] Passport
- [ ] Good shoes
- [ ] Film for the camera`,
  },
];
