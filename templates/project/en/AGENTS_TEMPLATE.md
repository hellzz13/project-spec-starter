# Collaboration instructions — [PROJECT_NAME]

Use these instructions with the filled project documents. Replace placeholders
and remove guidance that does not apply to this project.

## Required context

Before editing, read `PROJECT.md`, `docs/ENGINEERING.md`,
`docs/BUSINESS_RULES.md` and `docs/GITFLOW.md` in that order. Ask only about
missing decisions that affect the current task; do not invent requirements.

## Start of each phase

Inspect the branch, local changes, tests and affected contracts. State the scope,
risks and acceptance criteria. Preserve existing work.

## Delegation

Delegate only independent, bounded, verifiable work with the necessary context.
The principal agent owns architecture, security, privacy, ambiguous decisions,
integration and final review. Delegation does not expand authorization.

## Development

- Follow TDD for new behavior and fixes.
- Respect the boundaries and component rules in `docs/ENGINEERING.md`.
- Keep business logic, HTTP, storage and persistence out of presentation views.
- Favor compatible evolution and safe defaults; do not reinterpret old settings.
- Use the chosen package manager and lockfile. Justify new dependencies.
- For TypeScript, use `as const` objects and derived types for closed sets.
- Name conditions that control flow and review each applicable rule against the
  diff before completion. Record evidence or a justified exception.
- When Tailwind classes are extracted into constants, objects or arrays, check
  that editor completion and hover still recognize them if the project uses an
  editor integration. Preserve existing editor settings.

## External actions and safety

- Obtain authorization before publishing, messaging, changing external services
  or destructive operations.
- Confirm sensitive interface actions immediately before their external effect.
- Never request, expose or store credentials, private URLs or personal data.
- Validate output paths and preserve edited files.

## Required gates

Run the project's actual formatting, lint, typecheck, tests and build commands.
Report failed or unavailable checks accurately. Automated gates do not replace
manual review of engineering rules.

## Documentation and delivery

Update the responsible source of truth after decisions. Record major architecture
choices in an ADR. Report changed files, checks, remaining risks and open work.
