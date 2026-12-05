import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

function jsonResponse(status: number, body: unknown) {
  const text = body === null || body === undefined ? "" : JSON.stringify(body);
  return { ok: status >= 200 && status < 300, status, text: async () => text };
}

function textResponse(status: number, text: string) {
  return { ok: status >= 200 && status < 300, status, text: async () => text };
}

describe("API lab", () => {
  it("publishes a status and shows the queued sentence", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(202, null));
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("User id"), "u42");
    await user.selectOptions(screen.getByLabelText("Status"), "ONLINE");
    await user.type(screen.getByLabelText("Reason"), "login");
    await user.click(screen.getByRole("button", { name: "Publish" }));

    expect(fetchMock).toHaveBeenCalledWith("/api/users/u42/status", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ONLINE", reason: "login" }),
    });
    expect(screen.getByText("202")).toBeInTheDocument();
    expect(screen.getByText("Queued. The read model catches up after Kafka.")).toBeInTheDocument();
  });

  it("shows the five event fields after a 200 read", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, {
      userId: "u42",
      status: "ONLINE",
      reason: "login",
      occurredAt: "2026-12-04T00:00:00Z",
      version: 1,
    }));
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("User id"), "u42");
    await user.click(screen.getByRole("button", { name: "Read" }));

    expect(screen.getByText("userId u42")).toBeInTheDocument();
    expect(screen.getByText("status ONLINE")).toBeInTheDocument();
    expect(screen.getByText("reason login")).toBeInTheDocument();
    expect(screen.getByText("occurredAt 2026-12-04T00:00:00Z")).toBeInTheDocument();
    expect(screen.getByText("version 1")).toBeInTheDocument();
  });

  it("shows the empty read-model sentence on 404", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(404, null));
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("User id"), "u42");
    await user.click(screen.getByRole("button", { name: "Read" }));
    expect(screen.getByText("No status applied yet.")).toBeInTheDocument();
  });

  it("shows the Spring error string for a bad status", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(400, { error: "Bad Request" }));
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("User id"), "u42");
    await user.click(screen.getByRole("button", { name: "Bad status" }));

    expect(fetchMock).toHaveBeenCalledWith("/api/users/u42/status", expect.objectContaining({
      method: "PUT",
      body: JSON.stringify({ status: "NOPE", reason: "demo" }),
    }));
    expect(screen.getByText("Bad Request")).toBeInTheDocument();
  });

  it("does not call fetch when the user id is empty", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Publish" }));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("Kafka usage board", () => {
  it("starts with no scrape and no sample lag", () => {
    render(<App />);
    expect(screen.getByText("No scrape yet.")).toBeInTheDocument();
    expect(screen.queryByText("user-status-processor")).not.toBeInTheDocument();
  });

  it("shows UP from health", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { status: "UP" }));
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Health" }));
    expect(screen.getByText("UP")).toBeInTheDocument();
  });

  it("renders group lag and a service gauge from a prometheus fixture", async () => {
    const fixture = [
      'app_kafka_group_lag{group="user-status-processor"} 4',
      'app_service_metric_ewma{service="auth",metric="cpu.usage"} 0.5',
      'app_service_metric_max{service="auth",metric="cpu.usage"} 0.9',
    ].join("\n");
    fetchMock.mockResolvedValueOnce(textResponse(200, fixture));
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Scrape" }));

    expect(screen.getByRole("row", { name: /user-status-processor\s+4/ })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /auth\s+cpu\.usage\s+0\.5\s+0\.9/ })).toBeInTheDocument();
  });

  it("reports a failed scrape", async () => {
    fetchMock.mockRejectedValueOnce(new Error("down"));
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Scrape" }));
    expect(screen.getByText("The metrics endpoint could not be reached.")).toBeInTheDocument();
  });
});
