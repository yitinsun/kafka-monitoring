import { useState } from "react";
import {
  fetchHealth,
  fetchMeterNames,
  fetchUsage,
  publishBadStatus,
  publishStatus,
  readStatus,
  USER_STATUSES,
  type LabResult,
  type UsageScrape,
} from "./api/monitoring";

type Busy = "publish" | "read" | "bad" | "health" | "meters" | "scrape" | null;

export function App() {
  if (window.location.pathname !== "/") {
    return (
      <main className="unknown">
        <p className="wordmark">Kafka demo</p>
        <p>This demo has one page.</p>
        <a href="/">Back to the demo</a>
      </main>
    );
  }

  return <Bench />;
}

function Bench() {
  const [userId, setUserId] = useState("");
  const [status, setStatus] = useState<(typeof USER_STATUSES)[number]>("ONLINE");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  const [lab, setLab] = useState<LabResult | null>(null);
  const [health, setHealth] = useState<string | null>(null);
  const [meters, setMeters] = useState<{ total: number; shown: string[] } | null>(null);
  const [usage, setUsage] = useState<UsageScrape | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);

  async function run(which: Busy, action: () => Promise<void>) {
    setBusy(which);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <header className="top">
        <p className="wordmark">Kafka demo</p>
        <p>Publish a status. Read it back. Watch the groups.</p>
      </header>
      <main className="bench">
        <section className="panel" aria-label="API lab">
          <h2>API lab</h2>
          <label>
            User id
            <input value={userId} onChange={(event) => setUserId(event.target.value)} />
          </label>
          <label>
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value as (typeof USER_STATUSES)[number])}>
              {USER_STATUSES.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Reason
            <input
              value={reason}
              placeholder="login"
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <div className="actions">
            <button
              type="button"
              className="fill"
              disabled={busy === "publish"}
              onClick={() => run("publish", async () => {
                if (!userId.trim() || !USER_STATUSES.includes(status)) {
                  return;
                }
                setLab(await publishStatus(userId.trim(), status, reason));
              })}
            >
              {busy === "publish" ? "Sending…" : "Publish"}
            </button>
            <button
              type="button"
              className="fill"
              disabled={busy === "read"}
              onClick={() => run("read", async () => {
                if (!userId.trim()) {
                  return;
                }
                setLab(await readStatus(userId.trim()));
              })}
            >
              {busy === "read" ? "Sending…" : "Read"}
            </button>
            <button
              type="button"
              className="text"
              disabled={busy === "bad"}
              onClick={() => run("bad", async () => {
                if (!userId.trim()) {
                  return;
                }
                setLab(await publishBadStatus(userId.trim()));
              })}
            >
              {busy === "bad" ? "Sending…" : "Bad status"}
            </button>
          </div>
          {lab && (
            <div className="exchange">
              <span className="pill">{lab.pill}</span>
              {lab.summary && <p>{lab.summary}</p>}
              {lab.fields.map((field) => (
                <p key={field}>{field}</p>
              ))}
            </div>
          )}
        </section>

        <section className="board" aria-label="Kafka usage">
          <h2>Kafka usage</h2>
          <div className="actions">
            <button
              type="button"
              className="board-button"
              disabled={busy === "health"}
              onClick={() => run("health", async () => {
                try {
                  setHealth(await fetchHealth());
                } catch (error) {
                  setHealth(error instanceof Error ? error.message : "The metrics endpoint could not be reached.");
                }
              })}
            >
              {busy === "health" ? "Sending…" : "Health"}
            </button>
            <button
              type="button"
              className="board-button"
              disabled={busy === "meters"}
              onClick={() => run("meters", async () => {
                try {
                  setMeters(await fetchMeterNames());
                } catch (error) {
                  setMeters(null);
                  setUsageError(error instanceof Error ? error.message : "The metrics endpoint could not be reached.");
                }
              })}
            >
              {busy === "meters" ? "Sending…" : "Meters"}
            </button>
            <button
              type="button"
              className="board-button"
              disabled={busy === "scrape"}
              onClick={() => run("scrape", async () => {
                try {
                  setUsageError(null);
                  setUsage(await fetchUsage());
                } catch (error) {
                  setUsage(null);
                  setUsageError(error instanceof Error ? error.message : "The metrics endpoint could not be reached.");
                }
              })}
            >
              {busy === "scrape" ? "Sending…" : "Scrape"}
            </button>
          </div>
          {health && <p className={health === "UP" ? "ok" : "danger"}>{health}</p>}
          {meters && (
            <div className="meters">
              <p>{meters.total} names</p>
              {meters.shown.map((name) => (
                <p key={name} className="mono">{name}</p>
              ))}
            </div>
          )}
          {usageError && <p>{usageError}</p>}
          {!usage && !usageError && <p>No scrape yet.</p>}
          {usage && (
            <>
              <h3>Group lag</h3>
              <div className="scroll">
                <table>
                  <thead>
                    <tr><th>Group</th><th>Lag</th></tr>
                  </thead>
                  <tbody>
                    {usage.lag.map((row) => (
                      <tr key={row.group}>
                        <td>{row.group}</td>
                        <td className="mono">{row.lag}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3>Service gauges</h3>
              <div className="scroll">
                <table>
                  <thead>
                    <tr><th>Service</th><th>Metric</th><th>ewma</th><th>max</th></tr>
                  </thead>
                  <tbody>
                    {usage.gauges.map((row) => (
                      <tr key={`${row.service}|${row.metric}`}>
                        <td>{row.service}</td>
                        <td>{row.metric}</td>
                        <td className="mono">{row.ewma}</td>
                        <td className="mono">{row.max}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3>Pipeline latency</h3>
              <div className="figures">
                {usage.latency.count && <p className="mono">{usage.latency.count.suffix} {usage.latency.count.value}</p>}
                {usage.latency.sum && <p className="mono">{usage.latency.sum.suffix} {usage.latency.sum.value}</p>}
                {usage.latency.max && <p className="mono">{usage.latency.max.suffix} {usage.latency.max.value}</p>}
              </div>
              {usage.clientLag.length > 0 && (
                <>
                  <h3>Client lag</h3>
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr><th>Labels</th><th>Lag</th></tr>
                      </thead>
                      <tbody>
                        {usage.clientLag.map((row) => (
                          <tr key={`${row.labels}|${row.lag}`}>
                            <td className="mono">{row.labels}</td>
                            <td className="mono">{row.lag}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </main>
      <section className="steps" aria-label="How the demo works">
        <article>
          <h2>Publish</h2>
          <p>PUT returns 202 and the event is keyed by userId.</p>
        </article>
        <article>
          <h2>Read</h2>
          <p>GET stays 404 until user-status-processor applies a newer version.</p>
        </article>
        <article>
          <h2>Watch</h2>
          <p>The usage board reads Prometheus. Critical alerts stay on partition 0. This page does not consume system-alerts.</p>
        </article>
      </section>
      <p className="note">Demo metric generation is on by default in the server, so the board moves only while that process and a broker are running.</p>
    </>
  );
}
