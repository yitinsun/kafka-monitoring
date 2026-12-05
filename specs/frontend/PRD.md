# Frontend PRD: Kafka monitoring demo

The React app is a demo panel for the service in `.ai/greenfield/PRD.md`. It exercises every HTTP API in `specs/contracts/openapi.yaml` and shows Kafka usage from the Prometheus text that the service already exposes. It does not add a backend endpoint.

Binding contract: `specs/contracts/openapi.yaml`. Vocabulary: `specs/domain/glossary.md`. Visual rules: `DESIGN.md`.

The page is a demo. A live broker on `localhost:9092` is required before `mvn spring-boot:run`. `npm test` does not start Kafka or Spring.

## 1. What the operator can do

1. Publish a user status and see **202** with an empty body.
2. Read that user and see **200** plus the event, or **404** while the read model is still empty.
3. Send a bad status and see the **400** error text.
4. Refresh health, the metric-name list, and a statistics board parsed from Prometheus.

There is no login and no chart library. Numbers are tables and tiles.

## 2. Screens

One route, `/`. Unknown client routes show the wordmark and one sentence with a link home. That page is not a backend 404.

### 2.1 API lab

| Control | Calls |
|:--------|:------|
| User id, status select, reason, **Publish** | `PUT /api/users/{userId}/status` |
| Same user id, **Read** | `GET /api/users/{userId}/status` |
| **Bad status** | `PUT` with body `{"status":"NOPE","reason":"demo"}` |

Show the HTTP status on every call. **202** shows the fixed sentence “Queued. The read model catches up after Kafka.” and no JSON body. **200** shows `userId`, `status`, `reason`, `occurredAt`, and `version`. **404** shows “No status applied yet.” **400** shows the Spring error `error` field when present, otherwise “The status was rejected.”

Client checks before a normal publish: user id non-empty, status one of the five names. The bad-status button skips that check on purpose.

After **202**, the lab may poll **Read** a few times so the operator sees the event appear. Stop on **200** or after a short bound. Do not treat a still-**404** as a failed publish.

### 2.2 Kafka usage board

Three refreshes, each hitting one Actuator GET:

| Control | Calls | Shows |
|:--------|:------|:------|
| **Health** | `GET /actuator/health` | `status` |
| **Meter names** | `GET /actuator/metrics` | the `names` array, or a count plus the names that start with `app.` or `kafka.` |
| **Usage** | `GET /actuator/prometheus` | the tiles and tables below |

Parse the Prometheus text. Do not call a JSON stats API. There is not one.

| Tile or table | Series |
|:--------------|:-------|
| Group lag | `app_kafka_group_lag` with label `group` |
| Service gauges | `app_service_metric_ewma` and `app_service_metric_max` with labels `service` and `metric` |
| Pipeline latency | the `app_kafka_e2e_latency` family (Micrometer timer names include `_seconds_count`, `_seconds_sum`, and `_max` when present) |
| Client lag, if exported | `kafka_consumer_fetch_manager_records_lag` |

Empty text before the first scrape is “No scrape yet.” A failed fetch is “The metrics endpoint could not be reached.” Do not invent a zero lag when the scrape failed.

### 2.3 How the page teaches the demo

Three short steps under the lab, not photographs:

1. **Publish** — `PUT` returns **202** and the event is keyed by `userId`.
2. **Read** — `GET` stays **404** until `user-status-processor` applies a newer `version`.
3. **Watch** — the usage board reads Prometheus. Critical alerts stay on partition 0; this page does not consume `system-alerts`.

A one-line note: demo metric generation is on by default in the server, so the board moves only while that process and a broker are running.

## 3. Out of the client

Do not add CORS configuration to the Java service. Do not publish to Kafka from the browser. Do not add `click` counters, a partition editor, or a consumer-group admin call. Topic counts stay in `application.yml`.
