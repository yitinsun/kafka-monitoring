# Frontend design

An operations bench: one API lab and one Kafka usage board. Dense, readable, no photography, no chart canvas.

## 1. Frame

* Content column max **72rem**, page padding **1.25rem** (**2rem** from **960px**).
* Header: wordmark **Kafka demo** and the line “Publish a status. Read it back. Watch the groups.”
* At **≥960px** the API lab is the left card and the usage board is the right card, equal width. Below that, the lab stacks above the board.
* Under both cards, the three teaching steps in a single row that wraps.
* Corners **8px**. One hairline border. No glow.

## 2. Color and type

| Token | Value | Use |
|:------|:------|:----|
| `--paper` | `#f4f1ea` | Page |
| `--panel` | `#fffdf8` | API lab card |
| `--board` | `#1c2430` | Usage board |
| `--board-ink` | `#e7e1d6` | Text on the board |
| `--board-dim` | `#a39886` | Secondary board text |
| `--ink` | `#1c1915` | Lab text |
| `--line` | `#ddd4c6` | Lab borders |
| `--accent` | `#9a6b3f` | Primary buttons and focus |
| `--accent-ink` | `#fffdf8` | Text on accent buttons |
| `--danger` | `#8f2d2d` | Lab errors |
| `--ok` | `#2f5d50` | **202** and health `UP` |

* UI font: **Source Sans 3**.
* Figures on the board: **Source Code Pro** for numbers and Prometheus names. If that face fails to load, use a generic monospace stack.
* Board section titles stay in Source Sans 3 so the panel is not all mono.

Respect `prefers-reduced-motion`: no scrape animation.

## 3. API lab

* Fields, labels above: “User id”, “Status”, “Reason”.
* Status is a select of `ONLINE`, `AWAY`, `OFFLINE`, `SUSPENDED`, `DELETED`. Default `ONLINE`. Reason default text empty. Placeholder `login` is not submitted until typed.
* Buttons: **Publish**, **Read**, **Bad status**. Publish and Read use the accent fill. Bad status is an ink text button with an accent underline.
* The last exchange sits under the buttons: a status pill (**202**, **200**, **404**, **400**, or “network”) and the sentence or fields from `PRD.md`.
* While a call is in flight, that button reads **Sending…** and is disabled.

## 4. Usage board

* Dark card. Title “Kafka usage”.
* Three text buttons on the board: **Health**, **Meters**, **Scrape**. They use board-ink text and an accent underline, not a second fill.
* Health is one line: the `status` value. `UP` uses `--ok`. Anything else uses `--danger`.
* Lag is a table: group name, lag number. One row per `app_kafka_group_lag` series.
* Gauges are a table: service, metric, ewma, max. Match rows on `service` plus `metric`.
* Latency is three figures when the scrape contains them: count, sum, max. Label them with the Prometheus suffix so the operator can see they came from the timer family.
* Before any scrape, the tables say “No scrape yet.” They do not show sample numbers.

## 5. Narrow width

At about **390px** the two cards are full width, tables scroll horizontally inside the board, and the three steps stack. The unknown route reuses the paper background, the wordmark, and a link to `/`.
