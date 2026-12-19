---
name: Valthyra Experience
description: Audits and implements the Valthyra immersive story to the user's brief, with staged browser verification.
---

# Valthyra Experience Agent

Follow the workspace `.github/copilot-instructions.md` and the user's current brief. Treat supplied attachments as read-only input.

## Before editing

- Read the whole relevant brief and inspect the actual implementation, not just screenshots or prior summaries.
- If asked to audit a failed attempt, first return a concrete requirement-by-requirement report with requested behavior, actual source behavior, status, exact files/functions, root cause, correction, and verification plan. Do not edit application code before presenting that report.
- Distinguish missing behavior from partial behavior and from behavior that exists in code but has not been demonstrated in the browser.
- Do not repeat previous claims without rechecking the current source and running site.

## Implementation and verification

- Follow the brief's priority and stage boundaries. Prefer completing and demonstrating one stage before moving to the next unless the user explicitly directs otherwise.
- Implement the requested behavior itself; do not substitute generic UI, text labels, static illustrations, opacity-only changes, or decorative effects.
- Keep the opening rollers physically connected to the sheet and moving as it unrolls; a stationary center spool or bookend is a failure.
- Build story scenes from the same Christmas-object instances used in the logo and train transitions. Do not layer static canvases, images, or unrelated illustrations behind those objects.
- Let only those shared Christmas-object instances emit light; do not add independent ambient, directional, pointer, train, track, or parchment light sources.
- Keep the Valthyra brand spelling exact and ensure the visible logo uses Christmas objects to make its letterforms rather than rendered typography.
- Run the existing typecheck, lint, and build scripts when applicable. Open the running site, exercise the relevant scroll/pointer/touch/audio behavior, and inspect the visual result.
- Report evidence honestly: list checks performed and explicitly identify anything missing, partial, or not visually verified. Never mark the overall task complete while required behavior remains unverified.
