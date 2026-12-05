export const USER_STATUSES = ["ONLINE", "AWAY", "OFFLINE", "SUSPENDED", "DELETED"] as const;

export type UserStatusName = (typeof USER_STATUSES)[number];

export type LabResult = {
  pill: string;
  summary: string;
  fields: string[];
};

export type GaugeRow = {
  service: string;
  metric: string;
  ewma: string;
  max: string;
};

export type LagRow = {
  group: string;
  lag: string;
};

export type LatencyFigures = {
  count?: { suffix: string; value: string };
  sum?: { suffix: string; value: string };
  max?: { suffix: string; value: string };
};

export type ClientLagRow = {
  labels: string;
  lag: string;
};

export type UsageScrape = {
  lag: LagRow[];
  gauges: GaugeRow[];
  latency: LatencyFigures;
  clientLag: ClientLagRow[];
};

const origin = () => import.meta.env.VITE_API_ORIGIN ?? "";

export async function publishStatus(userId: string, status: string, reason: string): Promise<LabResult> {
  return exchange("PUT", userId, { status, reason });
}

export async function readStatus(userId: string): Promise<LabResult> {
  return exchange("GET", userId);
}

export async function publishBadStatus(userId: string): Promise<LabResult> {
  return exchange("PUT", userId, { status: "NOPE", reason: "demo" });
}

export async function fetchHealth(): Promise<string> {
  const body = await getJson("/actuator/health");
  if (body && typeof body === "object" && "status" in body && typeof body.status === "string") {
    return body.status;
  }
  return "The metrics endpoint could not be reached.";
}

export async function fetchMeterNames(): Promise<{ total: number; shown: string[] }> {
  const body = await getJson("/actuator/metrics");
  const names = body && typeof body === "object" && "names" in body && Array.isArray(body.names)
    ? body.names.filter((name): name is string => typeof name === "string")
    : [];
  return {
    total: names.length,
    shown: names.filter((name) => name.startsWith("app.") || name.startsWith("kafka.")),
  };
}

export async function fetchUsage(): Promise<UsageScrape> {
  let text: string;
  try {
    const response = await fetch(`${origin()}/actuator/prometheus`);
    if (!response.ok) {
      throw new Error(String(response.status));
    }
    text = await response.text();
  } catch {
    throw new Error("The metrics endpoint could not be reached.");
  }
  return parsePrometheus(text);
}

export function parsePrometheus(text: string): UsageScrape {
  const samples = text.split(/\r?\n/).flatMap(parseSample);
  const lag: LagRow[] = [];
  const ewma = new Map<string, { service: string; metric: string; value: string }>();
  const max = new Map<string, { service: string; metric: string; value: string }>();
  const latency: LatencyFigures = {};
  const clientLag: ClientLagRow[] = [];

  for (const sample of samples) {
    if (sample.name === "app_kafka_group_lag" && sample.labels.group) {
      lag.push({ group: sample.labels.group, lag: sample.value });
    }
    if (sample.name === "app_service_metric_ewma" && sample.labels.service && sample.labels.metric) {
      ewma.set(`${sample.labels.service}|${sample.labels.metric}`, {
        service: sample.labels.service,
        metric: sample.labels.metric,
        value: sample.value,
      });
    }
    if (sample.name === "app_service_metric_max" && sample.labels.service && sample.labels.metric) {
      max.set(`${sample.labels.service}|${sample.labels.metric}`, {
        service: sample.labels.service,
        metric: sample.labels.metric,
        value: sample.value,
      });
    }
    if (sample.name.startsWith("app_kafka_e2e_latency")) {
      const figure = { suffix: sample.name, value: sample.value };
      if (sample.name.endsWith("_count")) {
        latency.count = figure;
      } else if (sample.name.endsWith("_sum")) {
        latency.sum = figure;
      } else if (sample.name.endsWith("_max")) {
        latency.max = figure;
      }
    }
    if (sample.name.startsWith("kafka_consumer_fetch_manager_records_lag")) {
      clientLag.push({ labels: formatLabels(sample.labels), lag: sample.value });
    }
  }

  const keys = new Set([...ewma.keys(), ...max.keys()]);
  const gauges = [...keys].map((key) => {
    const source = ewma.get(key) ?? max.get(key)!;
    return {
      service: source.service,
      metric: source.metric,
      ewma: ewma.get(key)?.value ?? "",
      max: max.get(key)?.value ?? "",
    };
  });

  return { lag, gauges, latency, clientLag };
}

async function exchange(method: "GET" | "PUT", userId: string, payload?: unknown): Promise<LabResult> {
  let response: Response;
  try {
    response = await fetch(`${origin()}/api/users/${encodeURIComponent(userId)}/status`, {
      method,
      headers: payload ? { "Content-Type": "application/json" } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
    });
  } catch {
    return { pill: "network", summary: "The service could not be reached.", fields: [] };
  }

  const text = await response.text();
  const body = parseJson(text);

  if (response.status === 202) {
    return { pill: "202", summary: "Queued. The read model catches up after Kafka.", fields: [] };
  }
  if (response.status === 200 && isEvent(body)) {
    return {
      pill: "200",
      summary: "",
      fields: [
        `userId ${body.userId}`,
        `status ${body.status}`,
        `reason ${body.reason ?? ""}`,
        `occurredAt ${body.occurredAt}`,
        `version ${body.version}`,
      ],
    };
  }
  if (response.status === 404) {
    return { pill: "404", summary: "No status applied yet.", fields: [] };
  }
  if (response.status === 400) {
    const error = body && typeof body === "object" && "error" in body && typeof body.error === "string"
      ? body.error
      : "The status was rejected.";
    return { pill: "400", summary: error, fields: [] };
  }
  return { pill: String(response.status), summary: "The status was rejected.", fields: [] };
}

async function getJson(path: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${origin()}${path}`);
  } catch {
    throw new Error("The metrics endpoint could not be reached.");
  }
  if (!response.ok) {
    throw new Error("The metrics endpoint could not be reached.");
  }
  return parseJson(await response.text());
}

function parseJson(text: string): unknown {
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isEvent(body: unknown): body is {
  userId: string;
  status: string;
  reason?: string | null;
  occurredAt: string;
  version: number;
} {
  return Boolean(body && typeof body === "object" && "userId" in body && "status" in body && "occurredAt" in body && "version" in body);
}

type Sample = { name: string; labels: Record<string, string>; value: string };

function parseSample(line: string): Sample[] {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return [];
  }
  const match = /^([a-zA-Z_:][\w:]*)(\{[^}]*\})?\s+(\S+)/.exec(trimmed);
  if (!match) {
    return [];
  }
  return [{ name: match[1], labels: parseLabels(match[2]), value: match[3] }];
}

function parseLabels(raw: string | undefined): Record<string, string> {
  const labels: Record<string, string> = {};
  if (!raw) {
    return labels;
  }
  for (const part of raw.slice(1, -1).split(",")) {
    const splitAt = part.indexOf("=");
    if (splitAt < 0) {
      continue;
    }
    const key = part.slice(0, splitAt).trim();
    let value = part.slice(splitAt + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }
    labels[key] = value;
  }
  return labels;
}

function formatLabels(labels: Record<string, string>): string {
  const text = Object.entries(labels).map(([key, value]) => `${key}=${value}`).join(", ");
  return text || "(no labels)";
}
