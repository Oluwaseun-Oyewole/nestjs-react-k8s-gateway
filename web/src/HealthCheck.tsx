import { useState } from "react";

type Result = { state: "idle" | "loading" | "up" | "down"; message: string };

type HealthCheckProps = { label: string; name: string; url: string };

function HealthCheck({ label, name, url }: HealthCheckProps) {
  const [result, setResult] = useState<Result>({ state: "idle", message: "" });

  async function check() {
    setResult({ state: "loading", message: "Checking..." });
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });

      const body: { status?: string } = await res.json();
      const healthy = res.ok && body.status === "ok";
      setResult({
        state: healthy ? "up" : "down",
        message: `${name} is ${healthy ? "healthy" : "unhealthy"} (HTTP ${res.status})`,
      });
    } catch {
      setResult({ state: "down", message: "Could not reach the API" });
    }
  }

  return (
    <div className="health-check">
      <button
        type="button"
        className="counter"
        onClick={check}
        disabled={result.state === "loading"}
      >
        {label}
      </button>
      <p role="status" className={`health-${result.state}`}>
        {result.message}
      </p>
    </div>
  );
}

export default HealthCheck;
