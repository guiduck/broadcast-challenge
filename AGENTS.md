# Agent Instructions

This repository supports both Cursor and Codex-style agents. Keep the Cursor workflow intact:
`.cursor/rules/project-sdd-rules.mdc` and `.cursor/skills/**` are the canonical source of truth.

For Codex, use this file as the top-level project brief and load mirrored workflow instructions from
`.codex/skills/**` when a task matches one of those skills.

## Project Context

Treat `README.md` and the files in `docs/` as the current product context.

Project-specific context:

- Project name: Broadcast Hub
- Product one-liner: SaaS de broadcast fake para conexões, contatos e mensagens agendadas.
- Primary stack: React, TypeScript, Vite, Firebase Auth, Firestore, Firebase Functions, Material UI,
  and Tailwind CSS.
- Deployment target: Firebase Hosting plus Firebase Functions.
- Primary UI: personal landing page followed by an operational web app dashboard.

Broadcast Hub rules:

- Keep user-facing product copy in Portuguese.
- Keep code identifiers in English: file names, function names, hooks, types, constants, collection
  helpers, and internal field names.
- Keep implementation work in small Spec Kit slices; avoid large all-in-one specs.
- The first user-facing screen is Guilherme Figueiredo's personal landing page.
- The landing page must thank the reviewer for the challenge opportunity and link to LinkedIn,
  GitHub, and portfolio.
- Preserve the animated landing-to-login transition as a product/UI decision.
- Use `references/broadcast-hub-prototype/` as a visual and workflow reference only; production
  architecture must remain clean.
- Use Material UI for components and Tailwind CSS for styling/layout refinements.
- Use `web/` for the Vite React frontend and `functions/` for Firebase Functions.
- Do not use Firestore subcollections. Use flat collections with tenant fields such as `clientId`.
- Use Firestore realtime listeners for operational lists.
- Keep contact product fields limited to name and phone: UI labels in Portuguese, code fields as
  `name` and `phone`.
- Keep connection product fields limited to name: UI label in Portuguese, code field as `name`.
- Enforce SaaS tenant isolation in data access and Firestore security rules.
- Preserve the challenge requirement for functional programming style; avoid class-based domain
  models.

Frontend organization rules:

- Use kebab-case for frontend file and folder names under `web/src`.
- Keep React component, hook, function, type, constant, and field identifiers in normal English
  TypeScript casing inside files.
- Keep providers and contexts in `web/src/context`.
- Keep reusable hooks in `web/src/hooks`.
- Keep external service integrations and imperative SDK calls in `web/src/services`.
- Keep Zod validators in `web/src/utils/validators`.
- Keep static UI/product dictionaries in `web/src/utils/dictionary`, with one kebab-case or domain
  file per dictionary.
- Keep shared schema, domain, and form types separate from validators, preferably in `web/src/types`.
- Keep pages in `web/src/pages/<page-slug>/index.tsx`.
- Keep page-specific subcomponents inside the page folder, named with kebab-case file names.
- Keep page-specific orchestration hooks inside the page folder, named `use-<page-slug>-page.ts`.
  Pages should keep JSX focused on rendering and delegate URL sync, selection, dialogs, filters,
  derived labels, success messages, and submit/delete handlers to that hook.
- When consuming page hooks in a page, destructure returned values explicitly instead of keeping a
  broad `page` object in JSX. In the hook return object, list state/derived values first, then leave
  one blank line, then list actions/handlers/setters.
- In JSX, prefer boolean render blocks with `&&`. Avoid nested ternaries and avoid `? ... : null` in
  page/component markup; compute labels, props, and branching state before the return when needed.
- Name test files as `<component-or-module-name>.test.tsx` or `<component-or-module-name>.test.ts`.
- When testing a page or folder root implemented in `index.tsx`, keep the colocated test as
  `index.test.tsx`; page subcomponents keep their kebab-case base name, for example
  `summary-content.tsx` and `summary-content.test.tsx`.
- Do not create broad feature folders such as `web/src/auth` that mix provider, hook, types, schemas,
  validators, and tests.

Default product workflow:

1. develop idea and initial documentation in `docs/`
2. create a navigable prototype from docs and `references/lovable-template/`
3. use the prototype as frontend/reference model for the scalable application
4. specify, plan, task, and implement through Spec Kit
5. keep handoff, roadmap, and next spec prompt current after each implementation

## Spec Kit Workflow

The shared Spec Kit runtime lives in `.specify/`; generated feature artifacts live in `specs/`.
Use those folders for both Cursor and Codex.

When the user invokes or discusses Spec Kit commands such as `speckit.specify`,
`speckit.constitution`, `speckit.clarify`, `speckit.plan`, `speckit.tasks`, or implementation from
`tasks.md`, first load the relevant Codex mirror under `.codex/skills/`.

Before `speckit.constitution`, `speckit.clarify`, `speckit.specify`, or `speckit.plan`, load and
follow:

- `.codex/skills/project-context/SKILL.md`
- `.codex/skills/specify-prompt-engineer/SKILL.md`

For general prompt refinement or change-risk review, consider:

- `.codex/skills/project-prompt-engineer/SKILL.md`
- `.codex/skills/change-impact-review/SKILL.md`

For Lovable prototypes, load:

- `.codex/skills/lovable-prompt-engineer/SKILL.md`

The active plan reference is:

- `docs/next-spec-prompt.md`

## Conflict Handling

If `README.md`, `docs/`, `.specify/memory/constitution.md`, and generated artifacts in `specs/`
disagree, surface the conflict before proceeding. Resolve the smallest coherent interpretation with
the user instead of silently choosing one source.

## Optional Stack Skills

For frontend, web, or Next.js work, also consider relevant skills under `.agents/skills/`, for example:

- `.agents/skills/vercel-react-best-practices/SKILL.md`
- `.agents/skills/vercel-composition-patterns/SKILL.md`

For AI UI, chat UI, prompt workbench, or AI product flows, also consider:

- `.agents/skills/ai-elements/SKILL.md`
- `.agents/skills/ai-sdk/SKILL.md`

Do not load optional skills unnecessarily for unrelated backend, worker, scraper, or infra work.

## Engineering Guardrails

- Preserve existing public API contracts unless the user explicitly accepts a breaking change.
- Prefer additive changes and established project patterns over new abstractions.
- Keep implementation aligned with `docs/roadmap.md` and `docs/handoff.md`.
- Do not store secrets in source files; use environment-specific configuration.
- Update docs, tests, migrations, contracts, and operational notes when the change affects them.
- At the end of every implementation, update all affected documentation plus `docs/handoff.md` and
  `docs/roadmap.md`, and prepare the next Spec Kit `/speckit-specify` prompt in
  `docs/next-spec-prompt.md`. Treat this as a required closeout step even when the code change is
  otherwise complete.

