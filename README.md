# Royal Beads Edo

Website for **Royal Beads Edo**, a coral beads and traditional attire business in the Oba Market area of Benin City, Edo State, Nigeria.

Built as a Tech4Youth (AG Southern AI Class) capstone project and intended as a portfolio piece.

## What it does

- Presents coral bead sets **by occasion** (weddings, chieftaincy, festivals, celebrations)
- Explains how **custom orders** work (2 to 3 weeks, with ready dates confirmed only by the workshop)
- Tells the **story and meaning of Edo coral**, plus a **coral care and authenticity** guide
- Takes enquiries in its own **Enquire form**, which shows the set the visitor chose, and lists them on a **private dashboard**
- Includes the **Taoué Assistant** (Botpress) that answers common questions
- Has a **bridal regalia builder** and an in-browser **virtual try-on** (MediaPipe Face Landmarker)

All AI-generated imagery is labelled as concept images. See [`docs/ai-image-prompts`](docs/ai-image-prompts).

## Project docs

- [Feature rules](docs/RULES.md): the scored rules, client rules and the checklist every change is checked against
- [Phases](docs/PHASES.md): what's done, what's in progress and what's next
- [CLAUDE.md](CLAUDE.md): the steps every coding session runs before, during and after a change
- [PR template](.github/pull_request_template.md): puts the rules checklist in every pull request

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript
- Tailwind CSS
- Framer Motion
- `@mediapipe/tasks-vision` for the try-on
- Neon Postgres for enquiries (`db/schema.sql`)
- Deployed on Vercel. The public pages are static; the only server code saves enquiries and runs the dashboard.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

## Project structure

```
src/
  app/                 layout and the single-page home
  components/
    brand/             CowrieMark (pattern, full, small, line), Wordmark, CowriePattern
    motion/            Framer Motion reveals and the reduced-motion provider
    sections/          Header, Hero (AI image 1), Opening (cowrie film and scribble), Sea, Court,
                       Hands, Occasions, TryOnTeaser, CoralCare, Gallery, Enquire, Footer
    ui/                EnquireButton, MusicToggle (opt-in Afro-jazz)
  config/site.ts       business details, chat and dashboard settings
  data/                typed content: collections, FAQ, care tips
  features/
    enquiry/           the Enquire form, its checks and what each button carries
    dashboard/         the private enquiries dashboard
    regalia-builder/   bridal set builder
    try-on/            virtual try-on
db/schema.sql          the enquiries table
public/images/
  concept/             AI concept images (each shown with a "Concept image" tag)
  photos/              licensed Wikimedia photos (each shown with an on-image credit)
  try-on/              transparent bead overlays
docs/
  RULES.md             feature rules and the checklist
  PHASES.md            project phases
  client-brief.md      the approved client brief
  ai-image-prompts/    every AI image prompt used
```

## Configuration

Three environment variables, set in Vercel and never in the repo:

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | The enquiries database. Previews use a separate copy, so tests never mix with real enquiries. |
| `DASHBOARD_USER`, `DASHBOARD_PASSWORD` | The sign-in for `/dashboard` |

An Enquire button takes a `subject` from `src/features/enquiry/subject.ts`, such as `occasion:weddings`. The same form is a page at `/enquire`, for links from outside the site such as the chat assistant.

## The never rule

The site, chatbot and every feature must **never confirm a custom-set ready date**. Only the workshop confirms ready dates.
