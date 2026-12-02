# Delivery workflow — [PROJECT_NAME]

## Project decisions

Record the chosen repository host, branch policy, reviewers and release owner.
Do not assume a provider or paid feature.

## Permanent branches

### `[PRODUCTION_BRANCH]`

`[Purpose and protection policy.]`

### `[INTEGRATION_BRANCH, if used]`

`[Purpose and promotion policy, or not applicable.]`

## Temporary branches

Use short-lived feature, fix and documentation branches according to the
project's chosen naming convention.

## Common flow

1. Inspect the current branch, local changes and tests.
2. Create a focused change with relevant tests.
3. Run the required gates and review compatibility.
4. Review the diff against applicable engineering and business rules.
5. Open a review and merge only after the chosen approval policy is met.

## Hotfix

Record the emergency path, minimum checks, reviewer and follow-up work.

## Environments

Map branches and releases to actual environments; avoid assumed deployment.

## CI/CD

| Trigger     | Checks     | Deploy target      | Approval   |
| ----------- | ---------- | ------------------ | ---------- |
| `[Trigger]` | `[Checks]` | `[Target or none]` | `[Policy]` |

### Secrets and permissions

Use least privilege and approved secret storage. Never print credentials.

## Review policy

Review behavior, tests, compatibility, paths, security, accessibility,
documentation and distributed package contents when templates change.

## Synchronization and cleanup

Describe how temporary branches are updated and removed after merge.

## Platform limits

Document features unavailable on the chosen hosting plan and the team's manual
alternatives. Do not claim checks ran when they did not.
