# Greenfield scenario

**Intent:** the first build is the Spring Boot service in `.ai/greenfield/`. This file evaluates that build. It does not generate code.

**Path:** `PRD.md` → `SYSTEM_DESIGN.md` / `TECH_STACK.md` → Gate 2 `[APPROVED: yitin]` → topic catalog, user status, metrics → `mvn clean test`.

**Validation recorded:** `mvn clean test` on JDK 21, 30 tests, 0 failures. JaCoCo **190 / 205 lines (92.68%)** from `target/site/jacoco/jacoco.csv` as copied into `SDLC_METRICS.json` on 2026-10-16. This documentation pass did not re-run Maven.

**Not claimed:** `docker compose up` was not run. Docker was not installed on the machine when that was checked. `stage7` in the metrics file is the green Maven finish, not a running broker.

**Outputs that exist:** `pom.xml`, `src/**`, `docker-compose.yml`, `GATE2_APPROVAL.txt`, `SDLC_AUDIT_LOG.json`, `SDLC_METRICS.json`.

**Outputs of this stage:** no `frontend/`. The demo client was added later under `specs/brownfield/01-demo-ui.md`.
