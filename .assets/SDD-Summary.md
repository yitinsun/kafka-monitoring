# SDD summary — kafka-monitoring

Evaluation of the spec set in this repository. It does not generate Java or React. Binding product behavior stays in `.ai/greenfield/`. The demo client is `frontend/`, built from `specs/frontend/`.

Numbers below are copied from `SDLC_METRICS.json` (updated 2026-10-16). This documentation pass did not re-run `mvn clean test` and did not start Docker.

## Contents

1. What Spec-Driven Development meant on this project
2. Every markdown file — key points
3. Important considerations
4. Naming conventions here, and how other projects name the same ideas
5. Common issues and what to do
6. Short reading order

## 1. What Spec-Driven Development meant on this project

The first build was specified before Java existed. `.notes/overview.docx`, `.notes/ABOUTME.md`, `.notes/application.yml`, and `.notes/kafka-demo.zip` were absorbed into `.ai/greenfield/`. An agent implements only the current stage. Gate 2 is a file, `GATE2_APPROVAL.txt`, with the line `[APPROVED: yitin]`. After that, topics, user status, and metrics were written, then tests. A later change is a playbook, not a silent edit of the PRD.

The frontend request is a second spec set. It describes a page that calls the APIs that already exist and draws Kafka usage from Prometheus text. It does not add a stats route or a chart library. The page is `frontend/`.

### What worked

* Topic names, partition counts, and listener concurrency stay in `application.yml`. The Java config reads that file.
* The test suite can run without Docker. `@EmbeddedKafka` covers the pipeline. A live demo still needs a broker on `localhost:9092`.
* Coverage is a measured ratio. The recorded check is **190 covered / 205 lines (92.68%)**, above the 80% bar. The bar was not lowered when a dump produced 0.00.
* The new OpenAPI file lists the same user-status paths and the three Actuator reads the panel needs. It does not invent `ErrorResponse` or `/api/v1/stats`.

### Tendency

A demo panel tempts a new JSON API and a chart package. Those were written down as options in `specs/scenarios/03-ambiguous.md` and left out of v1. The panel parses `GET /actuator/prometheus`.

### Technology the specs actually bound

| Layer | Bound by | In the workspace |
|:------|:---------|:-----------------|
| Service | `.ai/greenfield/TECH_STACK.md` | Java 21, Spring Boot 3.3.5, spring-kafka, Actuator, Prometheus registry |
| Broker | same file, `docker-compose.yml` | `apache/kafka:3.8.0` on port 9092. Compose has not been run here. |
| Contract | `specs/contracts/openapi.yaml` | Written. springdoc is not a dependency. |
| Demo UI | `specs/frontend/TECH_STACK.md` | `frontend/` on Node 24. `npm test`: 9 passed. `npm run build` succeeded. Java coverage was not remeasured. |

## 2. Every markdown file — key points

### Root

#### `README.md`

How to run tests on JDK 21 and what a live broker is for. It is not a second product spec.

#### `AGENTS.md`

The agent entry. Do not edit `pom.xml` or `src/**` without Gate 2. Do not add a dependency that `TECH_STACK.md` does not name. Do not lower the 80% bar.

#### `GATE2_APPROVAL.txt`

`[APPROVED: yitin]`. This is the signature for the first Java build. A new public API or a new Maven dependency needs a new signature.

### `.ai/greenfield/`

These files generated the service. Do not fork them into `specs/greenfield/`.

#### `PRD.md`

`PUT` returns **202** with an empty body. `GET` returns **200** and a `UserStatusEvent`, or **404** with an empty body. Critical alerts use partition 0. `CRITICAL` means the sample is above threshold × 1.2 (CPU cutoff 1.08).

#### `SYSTEM_DESIGN.md`

Producers, listeners, the in-memory store, lag gauge, and dead-letter topics. Compacted changelog is not replayed at startup.

#### `TECH_STACK.md`

The Java allow-list and the broker image. React is not on this list. It is on `specs/frontend/TECH_STACK.md`.

#### `TESTING_PLAN.md`

The cases `mvn clean test` must cover, including CPU 1.0 as WARNING and a value above 1.08 as CRITICAL. No `@Disabled`.

#### `INSTRUCTIONS.md`

Append `SDLC_AUDIT_LOG.json`. Update `SDLC_METRICS.json` from real runs. Do not put secrets in either file.

#### `ORCHESTRATION_MANIFEST.md`

Stage order. Topic catalog, user status, and metrics come before the test command. Stage 6 is the broker Compose file, not an application image.

#### `KAFKA_MONITORING_SUMMARY.md`

The honest close of the Java build: 30 tests, 190/205 lines, Compose present and not executed.

### `specs/domain/`

#### `glossary.md`

Shared words for the service and the demo: status event, accepted publish, changelog, lag, demo load. Paths stay in the OpenAPI file.

### `specs/contracts/`

#### `openapi.yaml`

OpenAPI 3.0.3. Server `http://localhost:8080`. `PUT` and `GET /api/users/{userId}/status`. `GET /actuator/health`, `/actuator/metrics`, `/actuator/prometheus`. **202** and **404** have no schema body. **400** is Spring Boot’s default error JSON.

### `specs/brownfield/`

#### `01-demo-ui.md`

The client is specified. Generating `frontend/` is a later request. No Java change.

### `specs/scenarios/`

#### `01-greenfield.md`

Points at the Java build and the recorded 30 tests / 92.68% coverage. Does not claim a running broker.

#### `02-brownfield.md`

The demo spec and the OpenAPI file. The Java suite was not re-run for them.

#### `03-ambiguous.md`

Statistics come from Prometheus text. The board is tables and tiles. springdoc stays out.

### `specs/frontend/`

#### `PRD.md`

One page. Publish, read, and a deliberate bad status. A usage board that refreshes health, meter names, and Prometheus.

#### `DESIGN.md`

Paper lab card and a dark usage board. Source Sans 3 and Source Code Pro. No photographs and no chart canvas.

#### `TECH_STACK.md`

Node 24, React 19, Vite 6. Proxy `/api` and `/actuator` to port 8080. Allow-list has no chart package and no HTTP client framework.

#### `TESTING_PLAN.md`

Vitest with a mocked `fetch`. No coverage percentage. No live Kafka.

### `.assets/`

#### `SDD-Structure.txt`

The tree this pack follows. Backend specs stay under `.ai/greenfield/`.

#### `SDD-Summary.md`

This report.

## 3. Important considerations

1. `.ai/greenfield/` generates the service. `specs/frontend/` and this report judge or describe the demo. They do not replace the PRD.
2. Gate 2 is `[APPROVED: …]` in `GATE2_APPROVAL.txt`. It already covers the Java that is on disk. It does not cover a new Maven dependency.
3. One HTTP contract: `specs/contracts/openapi.yaml` matches the PRD. There is no generated Swagger UI.
4. An unlisted npm or Maven library is a stop.
5. Ambiguous UI ideas are a pick plus a risk in `03-ambiguous.md`. They are not a task list.
6. The demo playbook does not edit Java.
7. Coverage and “Compose was run” are copied from measurements. This pass did not invent a new ratio.
8. Broker address stays `${KAFKA_BOOTSTRAP:localhost:9092}`.
9. Agent rules point at the specs. They are shorter than the PRD.
10. A change to topic counts or to the public API goes back to requirements and needs a new signature.

## 4. Naming conventions here, and how other projects name the same ideas

First-build files use role names in `ALL_CAPS`. Ordered notes use a number and kebab-case.

| File | What it holds |
|:-----|:--------------|
| `.ai/greenfield/PRD.md` | What the service does |
| `.ai/greenfield/SYSTEM_DESIGN.md` | Topics, listeners, store |
| `.ai/greenfield/TECH_STACK.md` | Java versions and the Maven allow-list |
| `.ai/greenfield/TESTING_PLAN.md` | Java cases and `mvn clean test` |
| `specs/frontend/PRD.md` | What the demo page does |
| `specs/frontend/DESIGN.md` | Visual spec for that page |
| `specs/frontend/TECH_STACK.md` | Node allow-list |
| `specs/contracts/openapi.yaml` | HTTP contract |
| `specs/domain/glossary.md` | Shared language |
| `specs/brownfield/01-demo-ui.md` | One later change |
| `specs/scenarios/01-greenfield.md` | Evaluation of the first build |
| `AGENTS.md` | Agent entry at the repo root |

Other documentation habits, and what they correspond to here:

* **GitHub Spec Kit** uses `spec.md`, `plan.md`, and `tasks.md`. Here the product is `PRD.md`, the plan is split into `SYSTEM_DESIGN.md` and `TECH_STACK.md`, and there is no upfront `tasks.md`.
* **Kiro-style specs** use `requirements.md`, `design.md`, and `tasks.md`. `requirements.md` matches `PRD.md`. `design.md` is what this repo keeps as two files. `tasks.md` is the file this repo does not use for ambiguous work.
* **BMAD-style kits** use lowercase `prd.md` and `architecture.md` plus one story per file. This repo keeps `SYSTEM_DESIGN.md` and one playbook per change.
* **arc42** numbers a whole book, including a glossary chapter. This repo numbers only playbooks and scenarios.
* **ADRs** are one decision per file. `03-ambiguous.md` is one log for several phrases. `GATE2_APPROVAL.txt` is a signature, not an ADR.
* **Diátaxis** splits tutorials, how-to, reference, and explanation. `README.md` is the how-to. `openapi.yaml` is reference. There is no tutorial folder.
* **C4** splits context, container, component, and code. The container picture is the flow in `SYSTEM_DESIGN.md`.
* **OpenAPI-first** would drop the PRD. This repo keeps both, because partition rules and the empty **202** body are easy to lose in a schema alone. There is no AsyncAPI file. Topics are in `application.yml` and `SYSTEM_DESIGN.md`.
* **RFCs** allocate a global number before the work. `01-demo-ui.md` is local order.
* **One design doc** would mix API, UI, and rollout. The gates cite separate paths so an agent does not have to guess which section is binding.
* **Agent entrypoints** are `AGENTS.md` plus `.cursor/rules/*.mdc`. The `.mdc` frontmatter tells the editor when to load the rule. Product specs stay `.md` and `.yaml`.

Do not rename `.ai/greenfield/PRD.md` to `spec.md`. The gates cite that path. A new playbook is the next number and a kebab-case name.

## 5. Common issues and what to do

| Issue | What to do |
|:------|:-----------|
| Java is edited with no approval line. | Refuse until `GATE2_APPROVAL.txt` contains `[APPROVED: …]`. Specs and Compose may exist before that. |
| A chart library or a new stats route looks small. | Stop. `03-ambiguous.md` already picked Prometheus text and tables. A different pick needs a new signature. |
| `mvn` fails on `record` or `switch`. | The source is Java 21. The shell `JAVA_HOME` must be JDK 21, not JDK 8. `.vscode/settings.json` sets that for a new terminal. |
| JaCoCo says the line ratio is 0.00 after tests passed. | The agent did not dump `jacoco.exec` before the JVM was killed. Do not lower 0.80. The repair already keeps Surefire `@{argLine}`, waits on exit, and turns the lag monitor off in the IT. Re-read `jacoco.csv` after a green run. |
| Someone quotes a new coverage number without a csv. | Use **190/205 (92.68%)** until a new `target/site/jacoco/jacoco.csv` is summed. |
| `docker compose up` is described as done. | It was not run. Docker was not installed when that was checked. Tests still run through embedded Kafka. A live demo needs a broker on port 9092. |
| The demo page is generated in the same turn as these specs. | Do not create `frontend/` until someone asks for the client source. |
| `PUT` is treated as “the user is already ONLINE.” | **202** only means the producer accepted the event. `GET` can stay **404** until the processor applies a newer version. The lab copy says that. |
| CPU 1.0 is marked CRITICAL. | The cutoff is 0.90 × 1.2 = 1.08. 1.0 is WARNING. Critical uses a value above 1.08. |
| Two specs disagree on a path or a status code. | `openapi.yaml` and `.ai/greenfield/PRD.md` are the contract. Fix the drift before more code. |

## 6. Short reading order

| If you want | Read |
|:------------|:-----|
| A first look | `AGENTS.md`, `README.md`, then this file |
| Why the API is shaped | `.ai/greenfield/PRD.md` and `specs/contracts/openapi.yaml` |
| Why the topics are shaped | `.ai/greenfield/SYSTEM_DESIGN.md` |
| What may be installed | `.ai/greenfield/TECH_STACK.md` and `specs/frontend/TECH_STACK.md` |
| What “done” means for Java | `.ai/greenfield/TESTING_PLAN.md` and `KAFKA_MONITORING_SUMMARY.md` |
| What the demo page will do | `specs/frontend/PRD.md`, then `DESIGN.md` |
| What was refused for the UI | `specs/scenarios/03-ambiguous.md` |
| How to generate the client later | `specs/brownfield/01-demo-ui.md` and `specs/frontend/TESTING_PLAN.md` |
