# Brownfield scenario

**Intent:** later changes, one playbook at a time. This file does not generate code.

| Change | Playbook | State |
|:-------|:---------|:------|
| Demo UI | `specs/brownfield/01-demo-ui.md` | `[APPROVED: yitin]`. `frontend/` is in the workspace. `npm test`: 9 passed. `npm run build` succeeded. |
| OpenAPI file | `specs/contracts/openapi.yaml` | Written. No springdoc dependency. |

**Validation:** the Java suite is unchanged by these files. Do not claim a new `mvn test` from this scenario.

**Halt:** partition edits, a stats REST API, and a chart library are not rows in this table.
