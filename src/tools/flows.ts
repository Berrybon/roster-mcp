import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RosterClient } from "../client.js";
import { jsonResult, errorResult } from "../result.js";

/**
 * Abläufe (Flows): visuelle Automatisierungs-Workflows. Der Graph folgt Rosters
 * eigenem Schema (docs/schemas/roster-flow-1.schema.json im Repo) – zum Anlegen
 * eines neuen Flows am einfachsten einen bestehenden mit roster_get_flow holen,
 * als Vorlage anpassen und mit roster_save_flow zurückschreiben, statt den
 * Graphen komplett neu zu entwerfen.
 */
export function registerFlowTools(server: McpServer, client: RosterClient) {
  server.tool("roster_list_flows", "Listet alle Abläufe (Flows) auf.", {}, async () => {
    try {
      return jsonResult(await client.get("/flows"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_get_flow", "Holt einen Ablauf inkl. seines Graphen und Parameter.", { flow_id: z.string() }, async ({ flow_id }) => {
    try {
      return jsonResult(await client.get(`/flows/${flow_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_flow_templates",
    "Listet Flow-Vorlagen, die als Ausgangspunkt für einen neuen Ablauf dienen können.",
    {},
    async () => {
      try {
        return jsonResult(await client.get("/flows/templates"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_save_flow",
    "Legt einen neuen Ablauf an (flow_id leer lassen) oder überschreibt einen bestehenden. 'graph' und 'params' folgen Rosters Flow-Schema – am sichersten per roster_get_flow/roster_flow_templates eine Vorlage holen und gezielt anpassen.",
    {
      flow_id: z.string().optional().describe("leer = neuer Ablauf"),
      name: z.string(),
      description: z.string().optional(),
      graph: z.record(z.string(), z.any()).describe("Flow-Graph gemäß Rosters roster-flow-1-Schema"),
      params: z.array(z.record(z.string(), z.any())).optional(),
    },
    async ({ flow_id, name, description, graph, params }) => {
      try {
        const body = { name, description: description ?? "", graph, params: params ?? [] };
        const result = flow_id ? await client.put(`/flows/${flow_id}`, body) : await client.post("/flows", body);
        return jsonResult(result);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_flow", "Löscht einen Ablauf.", { flow_id: z.string() }, async ({ flow_id }) => {
    try {
      return jsonResult(await client.delete(`/flows/${flow_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_copy_flow", "Dupliziert einen Ablauf als Vorlage für Anpassungen.", { flow_id: z.string() }, async ({ flow_id }) => {
    try {
      return jsonResult(await client.post(`/flows/${flow_id}/copy`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_start_flow_run",
    "Startet einen Ablauf-Lauf auf einem Zielgerät (Vorschau/Test).",
    { flow_id: z.string(), device_id: z.string(), params: z.record(z.string(), z.string()).optional() },
    async ({ flow_id, device_id, params }) => {
      try {
        return jsonResult(await client.post(`/flows/${flow_id}/runs`, { device_id, params: params ?? {} }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_list_flow_runs", "Listet die Läufe eines Ablaufs.", { flow_id: z.string() }, async ({ flow_id }) => {
    try {
      return jsonResult(await client.get(`/flows/${flow_id}/runs`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_get_flow_run", "Holt den Status/die Ergebnisse eines einzelnen Ablauf-Laufs.", { run_id: z.string() }, async ({ run_id }) => {
    try {
      return jsonResult(await client.get(`/flow-runs/${run_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_cancel_flow_run", "Bricht einen laufenden Ablauf-Lauf ab.", { run_id: z.string() }, async ({ run_id }) => {
    try {
      return jsonResult(await client.post(`/flow-runs/${run_id}/cancel`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_rollout_flow_run",
    "Rollt einen erfolgreich getesteten Ablauf auf weitere Geräte aus.",
    { run_id: z.string(), target_type: z.enum(["client", "site", "group", "devices", "all"]), target_id: z.string().optional(), device_ids: z.array(z.string()).optional() },
    async ({ run_id, target_type, target_id, device_ids }) => {
      try {
        return jsonResult(
          await client.post(`/flow-runs/${run_id}/rollout`, { target_type, target_id: target_id ?? "", device_ids: device_ids ?? [] }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}
