# Engineering standards — [PROJECT_NAME]

Record the project's chosen technologies and exceptions here. A placeholder is
not a decision. Apply stack-specific guidance only after the stack is chosen.

## Collaboration

Start each phase by inspecting scope and repository state. Delegate bounded work
with independent review. Architecture, security, privacy and final validation
remain with the principal maintainer. Cost never reduces required quality.

## Stack decisions

| Area        | Options considered | Choice     | Reason     | Date           |
| ----------- | ------------------ | ---------- | ---------- | -------------- |
| Interface   | `[Options]`        | `[Choice]` | `[Reason]` | `[YYYY-MM-DD]` |
| API         | `[Options]`        | `[Choice]` | `[Reason]` | `[YYYY-MM-DD]` |
| Persistence | `[Options]`        | `[Choice]` | `[Reason]` | `[YYYY-MM-DD]` |
| Styling     | `[Options]`        | `[Choice]` | `[Reason]` | `[YYYY-MM-DD]` |
| Tests       | `[Options]`        | `[Choice]` | `[Reason]` | `[YYYY-MM-DD]` |
| Hosting     | `[Options]`        | `[Choice]` | `[Reason]` | `[YYYY-MM-DD]` |

## Runtime and version, when applicable

- Runtime and version: `[Chosen runtime and version, or not applicable]`.
- Version file and update policy: `[File and policy]`.
- For Node.js, keep `.nvmrc`, `engines.node`, CI and documentation compatible.

## Minimum principles

- Use strict typing where available; validate unknown values at boundaries.
- Prefer small functions, intent-revealing names and explicit exports.
- Give every flow-controlling condition a semantic name before use, including
  simple `if`, `while`, ternary and conditional callback expressions.
- Prefer exhaustive object mappings to `switch` for closed value sets.
- Keep structural validation separate from the rule using its result.
- Keep shared configuration in one coherent source at the smallest useful scope.
- Remove commented code, unused imports and debug logs.

## Naming and control flow

- Use `camelCase` for values and functions, `PascalCase` for types and classes.
- Module-level immutable primitive constants may use `UPPER_SNAKE_CASE`.
- Constant objects use `PascalCase` names and `UPPER_SNAKE_CASE` keys.
- Group more than two related function arguments in a typed object.
- Avoid nested ternaries. Use `.some()` for existence checks.
- Use `??` or explicit checks when `0`, empty strings or `false` are valid.
- Catch errors only to recover, translate or add useful context.

## Organization and dependency boundaries

Record actual directories and the direction of dependencies. Create a folder
when it has a real responsibility, not only to match a diagram.

| Area           | Responsibility                    | May depend on               |
| -------------- | --------------------------------- | --------------------------- |
| Presentation   | `[UI and interactions]`           | `[Use cases and contracts]` |
| Application    | `[Orchestration and rules]`       | `[Contracts]`               |
| Infrastructure | `[External APIs and persistence]` | `[Libraries and contracts]` |

For frontend features, presentation receives data and callbacks; controllers
and hooks coordinate state and interactions; services declare contracts; infra
implements HTTP, storage and other external integrations. For backend features,
controllers translate requests, use cases apply rules, ports define dependencies,
and repositories or infra implement them. Keep deep imports across domains out
of public APIs.

### Files and components

- Put types, stable constants and content at the smallest coherent scope.
- Do not create global `types` or `constants` files for unrelated items.
- Use `index` as a public entry point only when it improves discovery.
- Extract components when responsibility, reuse, tests, state or accessibility
  justify the boundary. Do not split solely by line count.
- Promote a local component to shared UI only with real reuse and a small API.
- Views do not perform HTTP, storage, persistence or domain transformations.

## Types and contracts

- Use `as const` objects with derived types for simple runtime value sets.
- Use enums only when an integration or public API requires the runtime enum.
- Use discriminated unions for mutually exclusive states.
- Use `satisfies` to validate structures while retaining literal inference.
- Use `Record` when every member of a union must be handled.
- Do not use `any` or assertions to bypass validation; narrow `unknown` values.
- Version editable manifests and migrate structural changes explicitly.

## Compatibility

Favor additive changes, safe defaults and isolated responsibilities. Existing
projects continue working without adopting new options. Do not reinterpret old
configuration or overwrite documents edited after bootstrap. Document the
impact and migration path of an unavoidable breaking change.

## Frontend, when applicable

- Use data and callbacks in presentation components; keep remote state in the
  chosen data tool rather than duplicating it locally.
- Give relevant conditional rendering expressions semantic names. Avoid numeric
  values with `&&`, which can render `0`; return `null` when nothing is shown.
- Show an accessible skeleton while a data-dependent screen first loads.
- Use a discriminated union for meaningful `idle`, `pending`, `success` and
  `error` states rather than one loading flag.
- Handle user actions in event handlers. Effects synchronize external systems;
  they do not calculate derived state or indirectly trigger user actions.
- Before adding an effect, identify the external system, consider render and
  event handlers, and check whether the installed framework already handles it.
  Review dependencies, cleanup and repeated mounting. Explain new or changed
  effects in the diff review; lint alone cannot prove an effect is needed.
- Meet keyboard, focus, contrast, semantic and screen-reader requirements.

### Tailwind and editor support, when chosen

When extracting Tailwind classes into constants, objects or arrays, preserve
completion, hover and recognition of local tokens in the chosen editor. Use the
project's naming convention for style constants. In VS Code, Tailwind CSS
IntelliSense can use `tailwindCSS.classFunctions` for functions or
`tailwindCSS.experimental.classRegex` for scoped constant patterns. Keep
`editor.quickSuggestions` enabled in strings when needed. Restrict patterns to
actual class containers, preserve existing workspace settings, and test a plain
literal, an array of local classes and an unrelated text string. Do not install
editor extensions or impose Tailwind on projects that do not choose it.

## Backend, when applicable

Separate controllers, use cases, ports and repositories. Validate inputs before
applying rules and enforce authorization on the server. Use named HTTP status
codes and centralize reused routes. Do not expose secrets or stack traces.

## Test-driven development

For new behavior or fixes: write an observable failing test, confirm its reason,
implement the minimum, refactor and run relevant gates. Domain rules,
permissions, dates, endpoints and integrations need direct coverage.

## Tools and hooks

Record tools actually chosen by the project. Inspect local scripts, formatter,
lint and editor settings before editing. Respect repository configuration and
format only files in scope. Review automatic fixes and run both formatting and
lint. Report unavailable tools without installing replacements implicitly.

| Gate   | Command     | Required for merge? |
| ------ | ----------- | ------------------- |
| Format | `[Command]` | `[Yes/No]`          |
| Lint   | `[Command]` | `[Yes/No]`          |
| Types  | `[Command]` | `[Yes/No]`          |
| Tests  | `[Command]` | `[Yes/No]`          |
| Build  | `[Command]` | `[Yes/No]`          |

## Security and privacy

Keep secrets out of repositories and logs. Use only safe examples in environment
files. Validate external inputs and apply least privilege. Define retention,
deletion and audit rules for personal data. If a credential is exposed, rotate
it immediately.

### Sensitive interface actions

Require explicit confirmation immediately before a sensitive, destructive or
high-impact external effect. State the action, target, scope and consequence.
Block duplicate submissions and report partial effects. A reliable, clear undo
may replace confirmation when recovery remains available long enough.

## Accessibility and experience

Use semantic markup, associated labels, visible focus and keyboard support.
Do not convey status only through color. Provide loading, success and error
feedback. Test relevant widths and assistive technologies.

## Definition of Done

- [ ] Behavior and errors have relevant tests.
- [ ] Compatibility, paths, security and accessibility were reviewed.
- [ ] Every applicable engineering rule was checked against changed files.
- [ ] Gates passed, including the distributed package when resources changed.
- [ ] Documentation and decisions match the implementation.
