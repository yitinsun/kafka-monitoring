# Frontend test plan

From `frontend/`, `npm test` runs Vitest and must finish with zero failures. Do not skip a case. There is no coverage percentage in this plan. Do not invent one to mirror JaCoCo.

Render with React Testing Library. Mock `fetch`. Do not start Spring Boot and do not start Kafka.

## 1. API lab

| Case | Expect |
|:-----|:-------|
| Publish `u42` / `ONLINE` / `login` | `PUT /api/users/u42/status` with that JSON. **202** and an empty body show “Queued. The read model catches up after Kafka.” |
| Read after a **200** body | The five event fields are visible |
| Read **404** | “No status applied yet.” |
| **Bad status** | `PUT` body status `NOPE`. The **400** `error` string is shown when the mock returns it |
| Empty user id | No `fetch` |

## 2. Usage board

| Case | Expect |
|:-----|:-------|
| First paint | “No scrape yet.” No fake lag numbers |
| **Health** with `{ "status": "UP" }` | The word `UP` is visible |
| **Scrape** of a fixture that contains `app_kafka_group_lag{group="user-status-processor"} 4` | A row for `user-status-processor` with lag `4` |
| The same fixture containing `app_service_metric_ewma{service="auth",metric="cpu.usage"} 0.5` and the matching `max` series | One gauge row for `auth` / `cpu.usage` |
| `fetch` rejects on scrape | “The metrics endpoint could not be reached.” |

The fixture is a string in the test. It is not a live broker.

## 3. Command

`npm test` on Node.js 24. When the app exists, `npm run build` must succeed and must not call the API.
