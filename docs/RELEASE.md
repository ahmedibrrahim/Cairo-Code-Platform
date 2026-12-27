# Publishing

Two copies reach learners, at different times:

| Copy | Updated by |
| --- | --- |
| Website, code.makesomestuff.org | Every push to `main` (`.github/workflows/pages.yml`), within minutes. No tests run |
| Offline copy inside the agent | An agent release whose `PLATFORM_VERSION` names a tag of this repo |

The website leaves out `tools`, `TclHTTPD`, `docs`, `CLAUDE.md`, `.github`, `.DS_Store` and `debug.log`. The agent's `scripts/prepare-platform.js` has its own list. Everything else in this repo is public on the site.

## Before merging

1. `node docs/dev/check-blocks.js`: no new failures.
2. Open the page and look at the browser console. For block changes, compile a sketch for each affected board.
3. With the agent running: Verify, Upload to a real board, Serial Monitor.
4. Think about agents already installed (see `AGENT_INTEGRATION.md`).

## After merging

1. Check that "Publish to GitHub Pages" is green and open the site with a hard reload.
2. For an app release, tag this repo (`v1.0.0-beta.N`) and follow `docs/RELEASE.md` in the agent repo.

To undo, revert the merge on `main`: that publishes the earlier version.
