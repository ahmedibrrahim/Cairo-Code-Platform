# Security policy

## Reporting a problem

Please **do not open a public issue** for a security problem. Instead, either:

- use GitHub's private reporting: **Security** tab → **Report a vulnerability**, or
- email **ahmed.ibrahim@makesomestuff.org** with the subject "Cairo Coding Playground security".

Tell us what you found and how to reproduce it. We'll reply as soon as we can and
credit you in the release notes if you'd like.

## How the playground keeps learners safe

- Everything it needs is served from its own site: no third-party scripts, fonts or trackers.
- The page's Content Security Policy only lets it connect to its own site and to
  Cairo Code Agent on the learner's own computer.
- Output from the agent and the board is shown as plain text, never as HTML.
- Address parameters (`?board=`, `?lang=`) are checked against fixed lists.

Verify, Upload and the Serial Monitor go through the
[Cairo Code Agent](https://github.com/ahmedibrrahim/Cairo-Code-Agent/blob/main/SECURITY.md)
app, which has its own security policy.
