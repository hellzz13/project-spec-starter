# ADR-011 — Offer English as an explicit language choice

- Status: Accepted
- Date: 2026-12-02

## Context

The 1.0.0 CLI generates Portuguese documents from a versioned profile. Users
also need English prompts, CLI feedback, a public site and generated documents.
Existing answers and edited project documents must keep their meaning and
content. Profile authors may provide their own resources.

## Decision

`init --language en` selects an English interface and the bundled English
profile. Omitting the option keeps `pt-BR`. The answer schema, stable IDs, states
and capability values remain language-neutral. The profile may declare a
`language`; absence means `pt-BR` for compatibility. A selected custom profile
must match the explicitly requested language, so the CLI cannot silently mix
interface and document languages. English resources use their own versioned
profile, question modules and templates. Local overrides retain precedence.

The website has English and Portuguese routes with explicit, accessible links.
Neither language selection nor the English profile overwrites files generated
or edited earlier.

## Consequences

- Old JSON answers continue to generate Portuguese documents by default.
- The same answers can generate English documents only after explicit selection.
- New localized profile resources require contract and package tests.
- Profile authors can translate resources without changing the answers schema.
- Separate interface and document languages may be considered later if a real
  use case requires it; this delivery selects both together.
