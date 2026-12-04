# Contributing — [PROJECT_NAME]

## Before starting

Read `PROJECT.md`, `docs/ENGINEERING.md`, `docs/BUSINESS_RULES.md` and
`docs/GITFLOW.md`. Agree on scope before work that changes public contracts.

## Branches and commits

Follow the branch policy in `docs/GITFLOW.md`. Keep changes focused and write
commit messages that describe their effect.

## Development cycle

For behavior changes, write a failing test, implement the smallest change,
refactor and run relevant gates. Preserve unrelated local changes.

## Required commands

Use the commands recorded in `docs/ENGINEERING.md`. Report unavailable tools;
do not silently replace the project's chosen package manager.

## Documentation and decisions

Update the document that owns a changed rule. Use an ADR for architectural or
hard-to-reverse decisions. Keep pending decisions distinct from rejected or
inapplicable ones.

## Security and accessibility

Review paths, authorization, secrets, keyboard use, focus, semantics and feedback
when applicable. Do not include private data in fixtures or logs.

## Migrations and incompatibilities

Prefer additive changes and safe defaults. Document and test migrations before
changing persisted or public contracts. Never overwrite edited project documents.

## Pull request and review

Explain behavior, tests, compatibility, risks and affected package contents.
Compare each applicable engineering rule with the diff, including manual checks.

## Definition of Done

- [ ] Behavior and errors are covered by relevant tests.
- [ ] Formatting, lint, types, tests and build pass when applicable.
- [ ] Security, accessibility and compatibility are reviewed.
- [ ] Documentation and decision records are current.
- [ ] The distributable package is checked when resources change.

## Code of conduct and support

`[Link to the project's chosen contribution and support policies.]`
