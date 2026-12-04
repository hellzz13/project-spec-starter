# Using the CLI

Use Node.js 24 or later. The CLI writes documents in the current directory; it
does not create a project folder. Run it in the intended destination:

```bash
npx project-spec-starter init --language en
```

The interview asks only applicable questions, then shows the answers and the
complete file plan before confirmation. `--dry-run` previews without writing.
Existing files block generation and are never silently overwritten.

## Versioned JSON answers

For repeatable generation, save an answers file using schema version `1`:

```json
{
  "schemaVersion": 1,
  "project": {
    "name": "Billing API",
    "summary": { "state": "pending" },
    "organization": { "kind": "single-app" },
    "nature": { "kind": "backend" },
    "capabilities": ["http-api"],
    "agentSupport": true
  },
  "runtime": { "node": { "enabled": true, "version": "24" } },
  "engineeringStandard": "recommended"
}
```

Preview and generate with the same input:

```bash
npx project-spec-starter init --language en --answers answers.json --dry-run
npx project-spec-starter init --language en --answers answers.json --yes
```

The answer keys, states and values are the same in both languages. Language is
an explicit CLI choice, not a new answer field. Without `--language`, Portuguese
remains the default for old and new answers.

## Custom profiles

Use `--profile FILE` for a local profile and `--overrides DIR` for resource
overrides. An English custom profile declares `"language": "en"` in its
versioned manifest. If `--language en` is given, the selected profile must be
English. Resources are read from overrides, then the selected profile, then the
bundled package. Existing edited documents remain the source of truth after
bootstrap and are not merged or overwritten.

Do not put credentials, private URLs or personal data in answers or templates.
