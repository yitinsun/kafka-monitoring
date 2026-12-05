# 01 — Demo UI

[APPROVED: yitin]

After Gate 4. This playbook records the React demo. The approval line above authorizes `frontend/` only. Do not edit `pom.xml` or `src/**` for this playbook.

## Impact

| Item | Effect |
|:-----|:-------|
| Java API | None. Paths stay those in `specs/contracts/openapi.yaml`. |
| Dependencies | None on the Spring Boot module. Frontend allow-list is `specs/frontend/TECH_STACK.md`. |
| Data | No new topic, partition count, or table. |

## What the client will do, when someone asks for source

* API lab for `PUT` and `GET /api/users/{userId}/status`, including a deliberate **400**.
* Usage board for `GET /actuator/health`, `GET /actuator/metrics`, and `GET /actuator/prometheus`.
* Dev server proxies `/api` and `/actuator` to port 8080.

## Halt

A chart library, a new `/api/v1/stats` route, or springdoc in `pom.xml` is a different playbook and needs a new signature. `openapi.yaml` stays the written contract if a UI is added later.
