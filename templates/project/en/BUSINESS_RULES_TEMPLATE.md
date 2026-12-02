# Business rules — [PROJECT_NAME]

## Conventions

Record each rule with a stable identifier, its owner, inputs, effects and edge
cases. Distinguish a pending decision from a rule declared not applicable.

## Glossary

| Term     | Meaning     | Source of truth       |
| -------- | ----------- | --------------------- |
| `[Term]` | `[Meaning]` | `[Document or owner]` |

## Actors and permissions

| Actor     | Allowed action | Resource     | Condition     |
| --------- | -------------- | ------------ | ------------- |
| `[Actor]` | `[Action]`     | `[Resource]` | `[Condition]` |

## Entities and states

| Entity     | State     | Allowed input | Next state | Effects     |
| ---------- | --------- | ------------- | ---------- | ----------- |
| `[Entity]` | `[State]` | `[Input]`     | `[State]`  | `[Effects]` |

## Rule catalog

### `[BR-001] [Short rule name]`

- Context: `[When the rule applies.]`
- Input and preconditions: `[Required information.]`
- Behavior: `[Observable result.]`
- Authorization: `[Who may perform the action.]`
- Persistence and events: `[Effects.]`
- Exceptions and errors: `[Boundary cases.]`
- Acceptance evidence: `[Test or review.]`

## Calculation rules

| Calculation | Formula or method | Rounding | Edge cases |
| ----------- | ----------------- | -------- | ---------- |
| `[Name]`    | `[Method]`        | `[Rule]` | `[Cases]`  |

## Time and timezone

- Reference timezone: `[Chosen timezone or pending.]`
- Date boundaries: `[How dates and intervals are interpreted.]`
- Clock source: `[System, user or external source.]`

## Errors and feedback

| Situation     | User feedback | Recovery   |
| ------------- | ------------- | ---------- |
| `[Situation]` | `[Message]`   | `[Action]` |

## Privacy and retention

- Personal data: `[Categories or none.]`
- Purpose and access: `[Purpose and authorized roles.]`
- Retention and deletion: `[Policy.]`

## Pending rules

| Decision     | Why it matters | Owner     | Next step  |
| ------------ | -------------- | --------- | ---------- |
| `[Decision]` | `[Impact]`     | `[Owner]` | `[Action]` |

## History

| Date           | Rule       | Change     | Reason     | Author     |
| -------------- | ---------- | ---------- | ---------- | ---------- |
| `[YYYY-MM-DD]` | `[BR-XXX]` | `[Change]` | `[Reason]` | `[Author]` |
