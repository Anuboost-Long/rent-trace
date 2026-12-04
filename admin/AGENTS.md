<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## UI direction

RentTrace should look premium and modern, not minimal or bare. A screen made only of plain lists, thin borders and default controls reads as
unfinished here. Aim for a polished, expressive design suited to a property product:

- Clear hierarchy with depth: layered surfaces, soft shadows, tinted or gradient accents, and glass or blur where they add something.
- Real imagery. Show property photos, avatars and illustrations instead of text-only rows, and give empty states a visual.
- A confident type scale, purposeful icons, colour that carries meaning, and smooth, meaningful motion.
- Cards, badges, progress and stat blocks are welcome when they make information quicker to read.

Keep clarity, accessibility (contrast, visible focus, touch targets of at least 44 pt, reduced motion) and responsiveness. Where a generic
guideline asks for restraint (fewer elements, "remove one thing", stripped-back styling), this project's direction wins.
