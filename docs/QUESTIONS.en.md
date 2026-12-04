# Interview questions

The English interview uses the same schema, IDs and answer values as Portuguese.
Only prompts and displayed labels change. Questions are conditional: monorepo
units are asked only for a monorepo, custom type descriptions only for custom
types, and Node.js version only when Node.js is selected.

| Topic         | Questions                                                                       |
| ------------- | ------------------------------------------------------------------------------- |
| Project       | Name, initial goal, organization, type, capabilities and agent support          |
| Monorepo unit | Name, path, type and capabilities for each unit                                 |
| Runtime       | Whether Node.js is used and its chosen version                                  |
| Engineering   | Recommended editable standards, user-provided standards or no initial standards |

For an optional decision, distinguish a value already defined from a pending
decision or one explicitly marked not applicable. The CLI does not infer a
framework from project type or capabilities.
