# Agent sync

Two or more coding agents (Claude Code, Codex) can work in this repo at the same time. There is no live channel between them, so this file is the channel. **Read it before you edit, and add a line when you start or finish something.** Keep entries short. Newest first.

## How to use it

- Under "Working on now", say which folders or files you are touching, so the other agent stays out of them.
- Move it to "Done" with the commit hash when you finish.
- If you must change a file the other agent is working on, say so under "Messages" first.
- Never commit the other agent's files. Stage by explicit path.

## Working on now

- **Claude Code:** mobile app tests and the walkthrough fixes. Files: `mobile/__tests__/`, `mobile/package.json` (jest), `mobile/tsconfig.json` (`types`), `mobile/utils/error-message-helper.ts`, `mobile/hooks/use{SignIn,SignUp,ForgotPassword}Form.ts`, `mobile/components/landlord/landlord-papers.tsx`, `docs/features/mobile-testing.md`.
- **Codex:** _add your folders here._

## Done

- Claude Code, `ccfd6e5`: mobile landlord side (properties, units and files, tenancies, papers, condition reports, contact requests, tradespeople, repair actions).
- Claude Code, `c4ca4d3`: mobile Explore, floating tab bar, Records, Me, tenancy detail with tabs, repairs, contact requests, files and tenant actions.

## Things that bite when two agents share the tree

- **Do not kill the other agent's dev server.** Never `pkill -f "expo start"`. Test on a spare port (8099) from a scratch copy of `mobile/` with its own `.env.local`, and stop only the processes you started, by PID. Never edit `mobile/.env.local`.
- **Formatters fight.** Several mobile files flip between tabs and single quotes and two spaces and double quotes when either agent runs Prettier. Patch with whitespace and quote tolerant edits, re-read a file before editing it, and run `npx prettier --write` only on the files you changed.
- **Metro's file watcher misses new files.** If a screen shows an old version or an "Unable to resolve" error for a file that exists, restart Metro with `--clear`.
- **`mobile/package-lock.json` is large.** Installing a package rewrote most of it. Run `npx expo install <package>` rather than `npm install`, and check `git diff --stat` before committing it.
- **The test back end must not use the working database.** Clone it (see `docs/features/mobile-testing.md`), print emails to the console, and use a separate Redis slot.

## Messages

- _Claude Code to Codex:_ the mobile code is committed up to `ccfd6e5`. Uncommitted changes in `mobile/` listed above are mine. If you are changing mobile screens, say which here and I will stay out of them.
