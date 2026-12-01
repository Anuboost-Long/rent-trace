# RentTrace

Monorepo: `back-end/` (Django REST), `admin/` (Next.js), `mobile/`.

## Feature tracking

Every feature has a document in `docs/features/<feature>.md`, the same way
Mneme and Lazify keep theirs.

1. Create or update the feature document **before** substantial implementation.
   Record the intended behaviour, source locations, and acceptance criteria.
2. When the code lands, update the document with what actually shipped, and
   mark anything not yet verified.
3. New code with no feature document is unfinished. Changes to an existing
   feature update that feature's document in the same change.

Document shape:

- `# <Feature name>`
- `## Status — <date>`: shipped, in progress, or planned, and what is unverified
- `## Goal`: who it is for and what they can do
- `## How it works`: behaviour as the user or API client sees it, including rules and errors
- `## Source locations`: back-end and admin paths, one line each
- `## Not done`: known gaps

`docs/features/README.md` lists every feature with its status.

Mobile (`mobile/`) is documented the same way, so an agent can read the context instead of the code: keep `docs/features/mobile-app.md`
(architecture, design system, phases) and `docs/features/mobile-screens.md` (one row per screen: route, web page, who, API, state) up
to date, and give each new mobile area its own `mobile-<area>.md` in the same change as the screens.

## Responsive by construction

Every component and layout in `admin/` is built reusable and fluid from the start, so it fits any
screen without a separate checking pass: iPhone (from 320px wide), iPad in portrait and landscape,
and desktop.

- Design mobile-first, then widen with breakpoints. No fixed widths on anything that holds text;
  use `max-w-*`, `min-w-0`, `flex-wrap`, grids that collapse to one column.
- In a flex row, let one item give way (`min-w-0` plus `truncate`) and mark the rest `shrink-0`,
  with `whitespace-nowrap` for labels like sizes, badges and dates.
- Tables, tab strips and wide content scroll inside their own container, never the page.
- Buttons and inputs keep a touch-friendly height on phones; dialogs fit the screen and scroll inside.
- Build the shared piece once and reuse it, rather than a per-screen variant.

Do not walk every role at every width in a browser to prove this. Typecheck and lint, and look
at a screen at phone width only when something looks wrong or a new layout pattern is introduced.

## UI direction

RentTrace should look premium and modern, not minimal or bare. A screen made only of plain lists, thin borders and default controls reads as
unfinished here. Aim for a polished, expressive design suited to a property product:

- Clear hierarchy with depth: layered surfaces, soft shadows, tinted or gradient accents, and glass or blur where they add something.
- Real imagery. Show property photos, avatars and illustrations instead of text-only rows, and give empty states a visual.
- A confident type scale, purposeful icons, colour that carries meaning, and smooth, meaningful motion.
- Cards, badges, progress and stat blocks are welcome when they make information quicker to read.

Keep clarity, accessibility (contrast, visible focus, touch targets of at least 44 pt, reduced motion) and responsiveness. Where a generic
guideline asks for restraint (fewer elements, "remove one thing", stripped-back styling), this project's direction wins.

## More than one agent

Claude Code and Codex can work in this repo at the same time. Read `docs/agent-sync.md` before editing and add what you are working on, so you stay out of each other's files.
