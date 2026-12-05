# Glossary

Shared names for the Spring Boot service and the React demo. HTTP paths and status codes are defined in `.ai/greenfield/PRD.md` and `specs/contracts/openapi.yaml`.

| Term | Meaning |
|:-----|:--------|
| User status | One of `ONLINE`, `AWAY`, `OFFLINE`, `SUSPENDED`, `DELETED`. |
| Status event | `UserStatusEvent`: `userId`, `status`, `reason`, `occurredAt`, `version`. `version` is `occurredAt` in epoch milliseconds. |
| Read model | In-memory map of the latest applied status per user. Lost on restart. |
| Accepted publish | `PUT /api/users/{userId}/status` returns **202** with an empty body. The event is handed to the Kafka producer. The read model may still be empty. |
| Newer version | The processor applies an event only when `version` is strictly greater than the stored version. |
| Topic | A Kafka log named in `application.yml`. The map key (`user-status`) is not always the topic name (`user-status-events`). |
| Partition | Ordered slice of a topic. Count is configuration. It can only grow. |
| Consumer group | An independent reader. Concurrency is threads per application instance. |
| Changelog | Compacted topic `user-status-changelog`. Latest status per `userId`. v1 does not replay it at startup. |
| Dead letter | `{sourceTopic}.DLT`. Invalid user-status records go there without retry. Other listener failures retry, then go there. |
| Critical alert | Published to partition **0** of `system-alerts`. The notifier logs it as a page. |
| Warning alert | Published to partition **1** or **2**. The notifier logs it as a ticket. |
| Lag | `app.kafka.group.lag`: sum of (log end offset − committed offset) for one group. Prometheus name `app_kafka_group_lag`. |
| End-to-end latency | Timer `app.kafka.e2e.latency` from sample timestamp to consume time on `system-metrics`. |
| Demo load | `MetricsPublisher` emits `cpu.usage` and `latency.p99.ms` every second while `app.demo.generate-metrics` is true. |
