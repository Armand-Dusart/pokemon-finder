# DESIGN.md

## Purpose
This file defines default UI and UX rules for repositories generated from this template.

It is intentionally generic. Tighten it later with product-specific decisions, flows, and brand direction.

## Design Goal
Build interfaces that are clear, coherent, fast to understand, and easy to extend.

Default priorities:
1. task clarity
2. information hierarchy
3. state clarity
4. responsiveness
5. visual polish

## Generic Product Principles
- Favor obvious flows over clever flows.
- Reduce the number of decisions required from the user.
- Make primary actions visually and structurally clear.
- Avoid hidden state changes and surprising navigation.
- Keep labels specific and action-oriented.
- Prefer consistency over novelty in shared product patterns.

## Default UX Rules
- Every screen should make the current goal obvious within a few seconds.
- Each page should have one primary action and a small number of secondary actions.
- Empty states must explain what the user can do next.
- Loading states must preserve layout stability whenever possible.
- Error states must state what failed, what the impact is, and what the user can do next.
- Success feedback should be visible but brief.
- Destructive actions should be explicit and hard to trigger accidentally.

## Default Information Architecture
- Put the most important content and actions above the fold when practical.
- Group related information into clear sections with short headings.
- Prefer progressive disclosure over dense walls of controls.
- Do not overload a single surface with setup, management, analytics, and destructive actions unless the workflow truly requires it.

## Accessibility Baseline
- Maintain sufficient color contrast.
- Support keyboard navigation for core interactions.
- Use semantic structure and accessible labels.
- Do not rely on color alone to communicate status or meaning.
- Ensure focus states remain visible.

## Default UI Stack Assumption
If the user has not specified a stack and the repository does not establish one, design for:
- `Next.js`
- `React`
- `TypeScript`
- `Tailwind CSS`
- `HeroUI`

That means:
- prefer reusable component composition over one-off page markup
- use HeroUI primitives and conventions before inventing custom interaction patterns
- use Tailwind for layout, spacing, and small styling adjustments
- avoid custom styling systems unless the project clearly needs one
