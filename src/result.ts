import { RosterApiError } from "./client.js";

/** Formatiert ein JS-Objekt als MCP-Tool-Textantwort (JSON, eingerückt). */
export function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

/** Fängt RosterApiError/sonstige Fehler ab und gibt sie als isError-Tool-Ergebnis zurück. */
export function errorResult(err: unknown) {
  const message = err instanceof RosterApiError ? err.message : err instanceof Error ? err.message : String(err);
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: message }],
  };
}
