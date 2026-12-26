import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RosterClient } from "../client.js";
import { jsonResult, errorResult } from "../result.js";

/**
 * Betrieb & Verwaltung: Todos, Wartungsfenster, Berichte, Audit-Log, Netzwerk-
 * Erkennung, Proxmox, Benutzer/eigene Rollen (lesend + Rollen-CRUD), Enrollment-
 * Tokens, Server-Infos. Echte Benutzerverwaltung (Anlegen/Passwort) bleibt außen
 * vor – Rollen-CRUD ja, aber Admin-Rechte bleiben laut Rosters eigenem Modell
 * ohnehin immer Admins vorbehalten.
 */
export function registerOperationsTools(server: McpServer, client: RosterClient) {
  // --- Todos ---
  server.tool("roster_list_todos", "Listet alle offenen/erledigten Todos flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/todos"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_todos", "Todos eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/todos`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_create_todo",
    "Legt ein Todo für ein Gerät an.",
    { device_id: z.string(), note: z.string(), due_date: z.string().optional().describe("YYYY-MM-DD, optional") },
    async ({ device_id, note, due_date }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/todos`, { note, due_date: due_date ?? "" }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_update_todo",
    "Ändert ein Todo (Text/Fälligkeit) oder markiert es als erledigt/offen.",
    { todo_id: z.string(), note: z.string().optional(), due_date: z.string().optional(), done: z.boolean().optional() },
    async ({ todo_id, note, due_date, done }) => {
      try {
        return jsonResult(
          await client.patch(`/todos/${todo_id}`, { note: note ?? "", due_date: due_date ?? "", done: done ?? null }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_todo", "Löscht ein Todo.", { todo_id: z.string() }, async ({ todo_id }) => {
    try {
      return jsonResult(await client.delete(`/todos/${todo_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  // --- Wartungsfenster ---
  server.tool("roster_list_maintenance", "Listet geplante Wartungsfenster (unterdrücken Alarme für den Zeitraum).", {}, async () => {
    try {
      return jsonResult(await client.get("/maintenance"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_create_maintenance",
    "Legt ein Wartungsfenster an: Alarme für eine Firma/einen Standort/ein Gerät werden im Zeitraum unterdrückt.",
    {
      target_type: z.enum(["client", "site", "device"]),
      target_id: z.string(),
      note: z.string().optional(),
      starts_at: z.string().describe("ISO-8601-Zeitpunkt"),
      ends_at: z.string().describe("ISO-8601-Zeitpunkt, muss nach starts_at liegen"),
    },
    async ({ target_type, target_id, note, starts_at, ends_at }) => {
      try {
        return jsonResult(
          await client.post("/maintenance", { target_type, target_id, note: note ?? "", starts_at, ends_at }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_maintenance", "Löscht/beendet ein Wartungsfenster vorzeitig.", { maintenance_id: z.string() }, async ({ maintenance_id }) => {
    try {
      return jsonResult(await client.delete(`/maintenance/${maintenance_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  // --- Berichte & Audit ---
  server.tool("roster_health_report", "Erzeugt den Flotten-Gesundheitsbericht (wie auf der Übersicht).", {}, async () => {
    try {
      return jsonResult(await client.get("/reports/health"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_list_report_schedules", "Listet geplante, wiederkehrende Berichte auf.", {}, async () => {
    try {
      return jsonResult(await client.get("/report-schedules"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_create_report_schedule",
    "Plant einen wiederkehrenden Gesundheitsbericht über einen bereits vorhandenen Alarm-Kanal (channel_id).",
    { channel_id: z.string(), title: z.string().optional(), frequency: z.enum(["daily", "weekly", "monthly"]).optional() },
    async ({ channel_id, title, frequency }) => {
      try {
        return jsonResult(
          await client.post("/report-schedules", { channel_id, title: title ?? "", frequency: frequency ?? "daily" }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_report_schedule", "Löscht einen geplanten Bericht.", { schedule_id: z.string() }, async ({ schedule_id }) => {
    try {
      return jsonResult(await client.delete(`/report-schedules/${schedule_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_audit_log",
    "Liest das Audit-Log (wer hat wann was geändert).",
    { query: z.record(z.string(), z.string()).optional().describe("optionale Filter, z. B. {user: 'dennis'}") },
    async ({ query }) => {
      try {
        return jsonResult(await client.get("/audit", query));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  // --- Netzwerk-Erkennung ---
  server.tool(
    "roster_start_network_scan",
    "Startet einen Netzwerk-Scan für ein CIDR an einem Standort (findet Geräte ohne Agent).",
    { cidr: z.string(), site_id: z.string(), scanning_device_id: z.string().describe("Geräte-ID, die den Scan durchführt") },
    async ({ cidr, site_id, scanning_device_id }) => {
      try {
        return jsonResult(await client.post("/network-scan", { cidr, site_id, device_id: scanning_device_id }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_site_assets", "Netzwerk-Assets (per Scan gefundene Geräte) eines Standorts.", { site_id: z.string() }, async ({ site_id }) => {
    try {
      return jsonResult(await client.get(`/sites/${site_id}/assets`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_adopt_network_asset",
    "Übernimmt ein gefundenes Netzwerk-Asset ins Inventar als (noch agentenloses) Gerät.",
    { asset_id: z.string() },
    async ({ asset_id }) => {
      try {
        return jsonResult(await client.post(`/network-assets/${asset_id}/adopt`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  // --- Proxmox ---
  server.tool("roster_list_proxmox_hosts", "Listet verwaltete Proxmox-VE-Hosts.", {}, async () => {
    try {
      return jsonResult(await client.get("/proxmox/hosts"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_list_proxmox_guests", "Listet VMs/Container eines Proxmox-Hosts.", { host_id: z.string() }, async ({ host_id }) => {
    try {
      return jsonResult(await client.get(`/proxmox/hosts/${host_id}/guests`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_reboot_proxmox_guest",
    "Startet eine Proxmox-VM/einen Container neu (node, type 'qemu'|'lxc' und vmid aus roster_list_proxmox_guests).",
    { host_id: z.string(), node: z.string(), type: z.enum(["qemu", "lxc"]), vmid: z.number().int() },
    async ({ host_id, node, type, vmid }) => {
      try {
        return jsonResult(await client.post(`/proxmox/hosts/${host_id}/reboot`, { node, type, vmid }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  // --- Benutzer & eigene Rollen ---
  server.tool("roster_list_users", "Listet Benutzer (ohne Passwörter/Hashes).", {}, async () => {
    try {
      return jsonResult(await client.get("/users"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_list_roles", "Listet eingebaute und eigene Rollen samt ihrer Rechte.", {}, async () => {
    try {
      return jsonResult(await client.get("/roles"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_create_role",
    "Legt eine eigene Rolle (Rechte-Set) an. Gültige Rechte u. a.: page.dashboard, page.devices, page.policies, page.scripts, page.settings, devices.operate.",
    { name: z.string(), permissions: z.array(z.string()) },
    async ({ name, permissions }) => {
      try {
        return jsonResult(await client.post("/roles", { name, permissions }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_update_role",
    "Ändert Name/Rechte einer eigenen Rolle.",
    { role_id: z.string(), name: z.string(), permissions: z.array(z.string()) },
    async ({ role_id, name, permissions }) => {
      try {
        return jsonResult(await client.put(`/roles/${role_id}`, { name, permissions }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_role", "Löscht eine eigene Rolle.", { role_id: z.string() }, async ({ role_id }) => {
    try {
      return jsonResult(await client.delete(`/roles/${role_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  // --- Enrollment-Tokens (zum Einbinden neuer Agenten) ---
  server.tool(
    "roster_list_enrollment_tokens",
    "Listet Enrollment-Tokens (zum Einbinden neuer Agenten) – ohne den Token-Klartext.",
    {},
    async () => {
      try {
        return jsonResult(await client.get("/enrollment-tokens"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_create_enrollment_token",
    "Erzeugt ein neues Enrollment-Token für die Agent-Installation. Wird NUR in dieser Antwort im Klartext zurückgegeben – danach nicht mehr abrufbar. Läuft immer ab (Standard 24h, max. 1 Jahr).",
    {
      label: z.string().optional(),
      max_uses: z.number().int().positive().optional().describe("0/leer = unbegrenzt oft nutzbar"),
      expires_in_hours: z.number().int().positive().optional().describe("0/leer = Standard 24h, max. 8760 (1 Jahr)"),
      site_id: z.string().optional().describe("optional: Token an einen Standort binden"),
    },
    async ({ label, max_uses, expires_in_hours, site_id }) => {
      try {
        return jsonResult(
          await client.post("/enrollment-tokens", {
            label: label ?? "",
            max_uses: max_uses ?? 0,
            expires_in_hours: expires_in_hours ?? 0,
            site_id: site_id ?? null,
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_enrollment_token", "Widerruft ein Enrollment-Token.", { token_id: z.string() }, async ({ token_id }) => {
    try {
      return jsonResult(await client.delete(`/enrollment-tokens/${token_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  // --- Eigene API-Tokens & Server-Info ---
  server.tool(
    "roster_list_api_tokens",
    "Listet die eigenen API-Tokens des angemeldeten Benutzers (ohne Klartext/Hash) – auch das, mit dem dieser MCP-Server selbst läuft.",
    {},
    async () => {
      try {
        return jsonResult(await client.get("/auth/api-tokens"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_me", "Zeigt den Benutzer, dem das aktuell verwendete Token gehört (Rolle, Rechte, Datenbereich).", {}, async () => {
    try {
      return jsonResult(await client.get("/auth/me"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_version", "Server-Version des Roster-Servers.", {}, async () => {
    try {
      return jsonResult(await client.get("/version"));
    } catch (err) {
      return errorResult(err);
    }
  });
}
