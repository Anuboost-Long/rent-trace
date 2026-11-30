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

Minimal UI is not a requirement. Choose a polished, expressive visual direction suited to the product, while preserving clarity, accessibility and responsiveness.
