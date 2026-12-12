import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RosterClient } from "../client.js";
import { jsonResult, errorResult } from "../result.js";

/** Geräte-Inventar: Liste, Details, Verlauf, Status-Unterseiten (lesend). */
export function registerDeviceTools(server: McpServer, client: RosterClient) {
  server.tool(
    "roster_list_devices",
    "Listet alle Geräte (Inventar) auf, für die der Token-Besitzer Sichtbarkeit hat. Optional per Freitext-Suche (Hostname, IP, Benutzer, Seriennummer, ...) filtern.",
    { search: z.string().optional().describe("Freitextsuche, z. B. Hostname oder IP") },
    async ({ search }) => {
      try {
        const devices = await client.get("/devices", { q: search });
        return jsonResult(devices);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_get_device",
    "Holt alle Details zu einem einzelnen Gerät (Hardware, OS, Software, Updates, Gruppen, Standort, ...).",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.get(`/devices/${device_id}`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_device_history",
    "Ereignis-/Änderungsverlauf eines Geräts (z. B. Policy-Zuweisungen, Feldänderungen).",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.get(`/devices/${device_id}/history`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_device_events",
    "Agent-/System-Events eines Geräts (z. B. Reboots, Agent-Neustarts).",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.get(`/devices/${device_id}/events`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_device_task_runs",
    "Lauf-Historie der Policy-Tasks eines Geräts.",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.get(`/devices/${device_id}/task-runs`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_device_check_history",
    "Verlauf der Ergebnisse eines einzelnen Policy-Checks auf einem Gerät.",
    { device_id: z.string(), check_id: z.string() },
    async ({ device_id, check_id }) => {
      try {
        return jsonResult(await client.get(`/devices/${device_id}/checks/${check_id}/history`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_client_tree",
    "Liefert den Firmen-/Standort-Baum (Clients → Sites) der Organisation.",
    {},
    async () => {
      try {
        return jsonResult(await client.get("/clients"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_list_groups",
    "Listet Geräte-Gruppen (Tags) auf.",
    {},
    async () => {
      try {
        return jsonResult(await client.get("/groups"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_create_group",
    "Legt eine neue Geräte-Gruppe an. 'rule' ist optional eine Auto-Zuordnungsregel (z. B. nach OS/Standort); leer = manuelle Zuordnung.",
    {
      name: z.string(),
      description: z.string().optional(),
      parent_id: z.string().optional(),
      rule: z.string().optional(),
    },
    async ({ name, description, parent_id, rule }) => {
      try {
        return jsonResult(
          await client.post("/groups", { name, description, parent_id: parent_id ?? null, rule }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_delete_group",
    "Löscht eine Geräte-Gruppe.",
    { group_id: z.string() },
    async ({ group_id }) => {
      try {
        return jsonResult(await client.delete(`/groups/${group_id}`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}
