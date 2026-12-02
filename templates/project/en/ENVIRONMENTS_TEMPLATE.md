# Environments and operations — [PROJECT_NAME]

## Environment matrix

| Environment | Purpose         | URL or endpoint   | Data          | Access               |
| ----------- | --------------- | ----------------- | ------------- | -------------------- |
| Local       | `[Development]` | `[Local address]` | `[Synthetic]` | `[Developers]`       |
| Staging     | `[Validation]`  | `[Address]`       | `[Policy]`    | `[Authorized roles]` |
| Production  | `[Users]`       | `[Address]`       | `[Real data]` | `[Authorized roles]` |

## Configuration per environment

List required variable names, owners and storage mechanisms. Never put secret
values or private URLs in this document.

| Name     | Purpose     | Environments | Source             |
| -------- | ----------- | ------------ | ------------------ |
| `[NAME]` | `[Purpose]` | `[List]`     | `[Safe mechanism]` |

## Runtime and reproducibility

Record runtime version, lockfile, build command and configuration differences.

## Deployment

- Trigger and approver: `[Policy]`.
- Steps and artifact: `[Procedure]`.
- Verification after deployment: `[Checks]`.

## Database and migrations

- Migration owner and order: `[Policy]`.
- Backup and rollback: `[Procedure]`.
- Compatibility with existing data: `[Evidence]`.

## Health and smoke tests

| Check     | Expected result | Owner     |
| --------- | --------------- | --------- |
| `[Check]` | `[Result]`      | `[Owner]` |

## Observability

Define logs, metrics, alerts and retention without leaking personal data.

## Rollback and recovery

Record safe recovery steps, conditions for rollback and incident communication.

## Promotion between environments

State which evidence is required before promoting an artifact or migration.

## Isolation rules

Keep credentials and data separated. Never use production secrets in local or
test environments. Confirm authorization before external changes.
