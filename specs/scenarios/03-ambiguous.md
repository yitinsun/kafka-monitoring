# Ambiguous requirements — frontend pass

This file records picks for the demo UI. It does not add tasks. Backend picks already live in `.ai/scenarios/AMBIGUOUS.md` (in-memory read model, Java 21, **202** on `PUT`, alert thresholds, demo traffic on by default, Compose for Kafka only).

## Statistics on screen

| Option | Risk |
|:-------|:-----|
| A. New `GET /api/v1/stats` | New public API |
| B. Read existing `GET /actuator/prometheus` | The panel must parse text; names follow Micrometer |
| C. Embed Grafana | Another process and a dashboard store |

**v1 pick: B.** The usage board scrapes Actuator. It does not add a meter or a topic.

## Charts

| Option | Risk |
|:-------|:-----|
| A. Chart library | Dependency outside `specs/frontend/TECH_STACK.md` |
| B. Tables and numeric tiles | No time-series picture |

**v1 pick: B.**

## Where the contract lives

Runtime Swagger was not added. **v1 pick:** `specs/contracts/openapi.yaml` is the written contract. springdoc stays halted until a later signature.
