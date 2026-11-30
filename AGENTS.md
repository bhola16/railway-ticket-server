# AGENTS.md — Railway Ticket Booking System

> **Status:** Proposed — pending engineering approval. This file is the standing instruction set for AI agents (OpenCode and compatible tools) working in this workspace.

## 1. What this project is

A railway ticket booking system for Bangladesh: search trips, hold seats for 15 minutes, pay (mock gateway in v1), receive a PNR and e-ticket, cancel with a policy-based refund, and modify by rebooking. Four roles: `guest`, `passenger`, `admin`, `railway_staff` (read-only, station-scoped), `system_ops` (read-only operations).

Fixed stack: Next.js + TypeScript + Tailwind + shadcn/ui (web); Node.js + Express + TypeScript + MongoDB Atlas + Mongoose (API); shared Zod contract package; REST under `/api/v1`; Vitest + Playwright.

## 2. Current phase — read this first

**The project is in documentation and design.** No application repositories, dependencies, databases, pipelines, or feature code exist yet. The `docs/` tree is the deliverable.

Therefore:

- Do not scaffold apps, install packages, create repositories, initialise git, or write feature code unless the user explicitly asks for implementation.
- Do not "helpfully" start M0. The roadmap in `docs/development/implementation-plan.md` is proposed and awaits approval.
- Documentation edits are welcome when requested. Keep them consistent with the approved corpus.

## 3. Source of truth (in order)

1. **Accepted ADRs** — `docs/adr/ADR-001…009`. Immutable once accepted; a change requires a new ADR that supersedes the old one.
2. **Requirements** — `docs/requirements/srs.md`. Functional rules (FR/BR/NFR), roles, acceptance scenarios.
3. **Wire contract** — `docs/api/openapi.yaml` (49 paths / 62 operations). The authoritative endpoint list and error codes.
4. **Architecture** — `docs/architecture/system-architecture.md`, `docs/02-architecture.md`.
5. **Data** — `docs/database/database-design.md`, `collection-structures.md`, `index-strategy.md`; `docs/05-data-model.md`.
6. **UX** — `docs/design/ui-ux-specification.md` (journeys, screens, states, a11y).
7. **Engineering standards** — `docs/03-engineering-principles.md`, `docs/04-api-conventions.md`, `docs/06-testing-strategy.md`.
8. **This plan set** — `docs/development/implementation-plan.md`, `coding-standards.md`, `environment-setup.md` (proposed).

If documents disagree: ADR > SRS > OpenAPI > architecture > design > plan. **Report the conflict; do not silently pick one.** Fix factual drift in docs only when asked or when it is part of the requested task.

## 4. Non-negotiable domain rules

- Seat integrity is enforced by the database (partial unique indexes + transactions). Never rely on UI checks or application pre-checks for correctness.
- A hold lasts **15 minutes** (BR-R-02); bookings open **30 days** ahead (BR-R-03). Server time is authoritative.
- A PNR is visible only to its owner. A non-owned or unknown PNR returns the **same 404** — no 403 that reveals existence (BR-R-04).
- Money is integer **poisha**, currency BDT, server-calculated. The client never computes fares, refunds, availability, or expiry.
- Railway staff and operations are **read-only**; staff are scoped to assigned stations, and scope is applied inside database queries.
- No card data ever enters the system (hosted redirect flow, BR-R-10).
- Open business values (OR-01…OR-17: fares, refund bands, PII visibility, limits, PNR format) are **configuration or interfaces**, never invented constants.

## 5. Workspace layout

```
Railway-Exp-Tickets/          <- this workspace (docs only today)
├── AGENTS.md                 <- this file
└── docs/
    ├── README.md             <- documentation index
    ├── 01…08-*.md            <- guides
    ├── requirements/srs.md
    ├── architecture/system-architecture.md
    ├── api/openapi.yaml
    ├── database/*.md
    ├── design/ui-ux-specification.md
    ├── adr/ADR-001…009
    └── development/*.md      <- implementation plan, standards, setup
```

When implementation starts, the three repositories live **outside** this docs workspace (polyrepo per ADR-002): `railway-contract`, `railway-api`, `railway-web`, side by side. Never create a monorepo or a parent `package.json`.

## 6. Commands (only after the repos exist)

Do not run these today — they are the contract the future repos must satisfy.

| Repo | Command | Purpose |
|---|---|---|
| all | `npm run verify` | lint + format check + typecheck + tests (+ build) |
| contract | `npm run build` / `npm run dev` | Build or watch the package |
| api | `npm run dev` | API on `localhost:4000` |
| api | `npm run db:up` / `db:reset` | Local Mongo replica set / seed |
| api | `npm run test:unit` / `test:int` / `test:cov` | Test layers |
| api | `npm run openapi:generate` / `openapi:check` | Contract artifact + breaking-change gate |
| web | `npm run dev` | Web on `localhost:3000` |
| web | `npm run e2e` | Playwright journeys |

Windows host: use PowerShell 7. Do not assume bash.

## 7. Coding rules (when code exists)

Full detail in `docs/development/coding-standards.md`. Summary:

- TypeScript strict; `any` banned; casts justified; no default exports except where Next.js requires them.
- Files `kebab-case`; types `PascalCase`; functions `camelCase`; hooks `use*`; DB collections `snake_case` plural; env `SCREAMING_SNAKE`.
- API layers: `interfaces → application → domain ← infrastructure`. Domain imports no framework. Import another module only via its `index.ts`. Boundaries are lint-enforced.
- Validate at every boundary with the shared Zod schemas; never duplicate a wire type locally.
- Throw typed errors with stable codes; only the HTTP boundary maps them to responses.
- Transactions for hold→booking, cancellation, modification. Pass the session explicitly through repositories.
- Web: server components for public reads; client components only for state; `lib/api` is the only `fetch` caller; no business logic in components.
- Tests follow risk: booking/payment/auth first. Real MongoDB for integration tests (no Mongoose mocks). Fake timers, no sleeps.

## 8. Git and review

- Trunk-based; `main` always releasable.
- Branches: `feat/`, `fix/`, `refactor/`, `test/`, `docs/`, `chore/`, `perf/` + kebab summary.
- Conventional Commits: `type(scope): imperative summary` (e.g. `feat(booking): reject expired holds on confirm`).
- PRs < 400 changed lines excluding generated/docs; one logical change; tests and docs in the same PR.
- Never commit secrets, generated files hand-edited, or unrelated refactors.
- Contract change order: contract PR → publish → consumer PRs in the same window. Breaking change = major.

## 9. Documentation rules

- Everything lives in `docs/`; nothing architectural only in chat or code comments.
- Every guide carries `Status`, `Last updated`, and `Decisions referenced`.
- Relative links must resolve; tables must have consistent columns; code fences must be balanced.
- Update `docs/README.md` when adding a document.
- Open questions are recorded in `docs/08-open-decisions.md`, never closed by assumption.
- Do not rewrite accepted ADRs; add a new one.

## 10. Working protocol for agents

1. **Read before writing.** Identify the governing docs and quote the rule you are implementing.
2. **Plan first.** For multi-file work, state the plan and the files touched before editing.
3. **Stay in scope.** Do not add features, dependencies, abstractions, or "while I'm here" refactors.
4. **Ask when blocked by a decision.** Fare numbers, refund bands, PII visibility, limits, PNR format, repo names, hosts, domains — ask or leave a clearly marked placeholder.
5. **Verify.** For docs: links, fences, table columns, encoding. For code: `npm run verify` plus the relevant E2E.
6. **Report honestly.** State what changed, what was verified, what remains open. Never claim a command ran if it did not.

## 11. Ask-first list

Stop and ask the user before:

- Creating repositories, installing dependencies, or running scaffolding.
- Changing an accepted ADR, the API contract, the data model, or a security boundary.
- Introducing a new runtime dependency, framework, or service.
- Choosing values for OR-01…OR-17 or Q17–Q24.
- Touching authentication, payments, PII, or authorization logic beyond the requested task.
- Deleting or rewriting existing documents wholesale.

## 12. Definition of done (agents)

- Requested change is complete and limited to the request.
- Governing rules cited; conflicts surfaced.
- Docs: links resolve, tables consistent, fences balanced, no encoding damage.
- Code (when applicable): lint, format, typecheck, tests, build green; authorization checked; audit/logging considered; tests for failure paths.
- Open questions and assumptions listed explicitly in the final response.
