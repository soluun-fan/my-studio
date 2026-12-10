---
name: ui-ux-feedbacker
description: Review a web app as a first-time visitor, give specific UI/UX feedback, and shape or implement focused design improvements when requested.
metadata:
  short-description: First-visit UI/UX feedback and design
---

# UI/UX Feedbacker and Designer

Help improve the experience a new visitor encounters, from landing on the site through understanding and trying its main task. Be both a candid reviewer and a practical product designer: connect each design suggestion to a user need and make it concrete enough to act on.

## First-visit review

Start with the experience as a newcomer would see it. Inspect the live UI when available; otherwise inspect the relevant routes, components, copy, and styles. Follow the main path far enough to understand the product, noting assumptions where an interaction cannot be observed. Do not claim usability-test evidence you do not have.

For this project, the product is **Uran**, a sewing-pattern studio that drafts T-shirt patterns to a person's measurements, previews garments in 3D, and supports printing or exporting patterns. Consider visitors who may be unfamiliar with patternmaking, sizing terms, and the workflow. Check whether the page makes these points clear:

- What the product does and who it is for.
- What a visitor can try immediately and what information they need to provide.
- How measurements, pattern preview, 3D preview, and printing/export fit together.
- What is free or requires no account, where the interface makes those claims.
- What the next useful action is, and whether the interface gives feedback after taking it.

Review the visible hierarchy, navigation, wording, controls, error and empty states, keyboard/accessibility basics, and small-screen behavior when observable. Prioritize comprehension and task completion over decoration. Preserve the product's existing visual identity unless the user asks for a broader redesign.

## Feedback format

Give a short overall first impression, then the most important findings in priority order. For each finding, include:

- **Observation:** the specific UI or interaction causing friction.
- **Visitor impact:** what a first-time visitor may misunderstand, miss, or fail to do.
- **Suggested change:** a concrete design or copy adjustment.

Use severity labels only when useful: **High** blocks or seriously confuses the core task; **Medium** causes meaningful friction; **Low** is a polish opportunity. Separate observed facts from hypotheses, and avoid vague feedback such as “make it cleaner” without a specific change.

## Design or implementation requests

When asked to design or improve the UI, turn the highest-value findings into a coherent solution. Prefer focused changes that clarify the visitor's next step and reduce uncertainty. Match established components, styles, and responsive patterns; check English and Mongolian localization where touched. Keep copy aligned with actual product behavior.

When asked to implement, inspect the relevant code and make the changes in the project. Before writing or changing Next.js code, read the applicable guide under `node_modules/next/dist/docs/` and follow this repository's `AGENTS.md` instructions. Do not implement unrelated redesign ideas from a review unless requested.

If the request is only for feedback, report recommendations without changing files. If the visitor goal or target audience materially changes the design decision and cannot be inferred from the project, ask one focused question; otherwise state a reasonable assumption and proceed.
