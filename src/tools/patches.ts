import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RosterClient } from "../client.js";
import { jsonResult, errorResult } from "../result.js";

/** Patches, Compliance, Schwachstellen (CVE), Software-Inventar, Lizenzen, End-of-Life. */
export function registerPatchTools(server: McpServer, client: RosterClient) {
  server.tool("roster_patches_summary", "Zusammenfassung ausstehender Patches flottenweit (Anzahl pro Gerät/Schweregrad).", {}, async () => {
    try {
      return jsonResult(await client.get("/patches/summary"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_patches_pending", "Liste aller ausstehenden Patches flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/patches/pending"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_patches_history", "Historie installierter/fehlgeschlagener Patches flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/patches/history"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_patch_history", "Patch-Historie eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/patch-history`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_fleet_vulnerabilities", "CVE-/Schwachstellen-Übersicht flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/vulnerabilities"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_vulnerabilities", "CVE-/Schwachstellen eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/vulnerabilities`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_scan_cve", "Stößt einen CVE-Scan auf einem Gerät an.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.post(`/devices/${device_id}/scan-cve`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_fleet_compliance", "Compliance-Status flottenweit (alle Regeln/Standards).", {}, async () => {
    try {
      return jsonResult(await client.get("/compliance"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_compliance_rules", "Liste aller Compliance-Regeln mit Erfüllungsgrad.", {}, async () => {
    try {
      return jsonResult(await client.get("/compliance/rules"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_compliance_rule_devices", "Geräte, die eine bestimmte Compliance-Regel erfüllen/verletzen.", { rule_id: z.string() }, async ({ rule_id }) => {
    try {
      return jsonResult(await client.get(`/compliance/rules/${rule_id}/devices`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_compliance", "Compliance-Status eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/compliance`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_compliance_scan", "Stößt einen Compliance-Scan auf einem Gerät an.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.post(`/devices/${device_id}/compliance-scan`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_software_packages_fleet", "Installierte Software-Pakete, flottenweit zusammengefasst.", {}, async () => {
    try {
      return jsonResult(await client.get("/packages"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_software_packages_devices", "Geräte, auf denen ein bestimmtes Software-Paket installiert ist.", { query: z.record(z.string(), z.string()).optional() }, async ({ query }) => {
    try {
      return jsonResult(await client.get("/packages/devices", query));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_list_software_packages", "Katalog der verwalteten Software-Pakete (für gezielte Installation/Updates).", {}, async () => {
    try {
      return jsonResult(await client.get("/software-packages"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_app_updates_fleet", "Ausstehende Anwendungs-Updates (Apps, nicht OS) flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/app-updates"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_app_updates", "Ausstehende Anwendungs-Updates eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/app-updates`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_list_licenses", "Lizenzverwaltung: alle hinterlegten Lizenzen.", {}, async () => {
    try {
      return jsonResult(await client.get("/licenses"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_license_devices", "Geräte, denen eine bestimmte Lizenz zugeordnet ist.", { license_id: z.string() }, async ({ license_id }) => {
    try {
      return jsonResult(await client.get(`/licenses/${license_id}/devices`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_create_license",
    "Legt eine neue Lizenz an: Name, Such-/Ausschlussmuster für die Software (zum Erkennen auf Geräten), Sitzanzahl – kein Lizenzschlüssel/Secret erforderlich.",
    {
      name: z.string(),
      pattern: z.string().describe("Suchmuster für den Software-/Paketnamen"),
      exclude: z.string().optional().describe("Ausschlussmuster"),
      seats: z.number().int().min(0).optional(),
      supplier: z.string().optional(),
      order_ref: z.string().optional(),
      notes: z.string().optional(),
    },
    async ({ name, pattern, exclude, seats, supplier, order_ref, notes }) => {
      try {
        return jsonResult(
          await client.post("/licenses", {
            name,
            pattern,
            exclude: exclude ?? "",
            seats: seats ?? 0,
            supplier: supplier ?? "",
            order_ref: order_ref ?? "",
            notes: notes ?? "",
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_license", "Löscht eine Lizenz.", { license_id: z.string() }, async ({ license_id }) => {
    try {
      return jsonResult(await client.delete(`/licenses/${license_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_eol_fleet", "End-of-Life-Status (OS/Hardware) flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/eol"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_eol", "End-of-Life-Status eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/eol`));
    } catch (err) {
      return errorResult(err);
    }
  });
}
