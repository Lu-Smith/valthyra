# Valthyra project instructions

## Project context

- The canonical brand spelling is **Valthyra**.
- This is a React, TypeScript, Vite, and Three.js story experience. Read the current implementation and the user's supplied brief before changing it.
- The user's brief is the acceptance criteria. Do not silently replace requested behavior with a conventional scrolling article, decorative approximation, or placeholder.

## Required workflow

1. For a correction or audit request, inspect the relevant source and report each requirement as implemented, partial, missing, or unverified. Name the responsible files, components, functions, and the concrete gap. Do not infer success from a class name or an existing component.
2. For a multi-feature visual request, work in the user's stated priority order and keep the work staged. Do not claim a stage is complete until its behavior has been exercised in the running site and visually checked.
3. Keep scroll-driven scene progress separate from pointer-controlled interactions. Check touch and reduced-motion behavior where relevant.
4. Preserve working behavior and unrelated user changes. Make focused changes and update directly relevant tests or documentation.
5. Run the smallest relevant checks, then verify the exact interaction in a browser. Report what was tested and what remains unfinished; never describe unverified behavior as complete.

## Valthyra acceptance criteria

- The opening is a physical-looking parchment scroll that visibly unrolls, with the opening composition limited to the requested Christmas-object Valthyra logo.
- Rollers must move with the unrolling parchment; do not leave a stationary center cylinder or bookend-like prop in the opening.
- Visible logo letterforms must be formed by Christmas objects. A hidden text mask may be used for object placement, but rendered text or typography decorated with objects is not an acceptable substitute.
- Story illustrations must be formed by the same Christmas-object instances that form the logo and travel with the train; do not overlay separate static or pre-rendered scene artwork.
- Fire, when implemented, must spread horizontally from left to right with organic flame motion and embers; do not substitute a vertical edge effect or static decoration.
- Logo-to-train and train-to-scene changes must be visible object-based transitions, not only fades or unrelated scene swaps.
- The train must travel along one connected route in sync with story progress.
- Only the Christmas-object instances that begin in the logo may emit light; do not add ambient, directional, pointer, train-headlamp, track-lantern, or parchment lighting.
- Keep the environment dark and atmospheric, with visibly rendered mist and illumination coming only from those moving Christmas objects.
- Sound controls must control actual audible playback. State clearly if sounds are synthesized or loaded assets, and test mute/unmute.
- Keep the opening free of extra title, description, and call-to-action content when the brief requires logo-only composition.
