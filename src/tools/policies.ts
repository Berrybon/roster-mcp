import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RosterClient } from "../client.js";
import { jsonResult, errorResult } from "../result.js";

/** Richtlinien (Policies): CRUD, Checks, Tasks, Zuweisungen; dazu die Skript-Bibliothek. */
export function registerPolicyTools(server: McpServer, client: RosterClient) {
  server.tool("roster_list_policies", "Listet alle Richtlinien samt ihrer Checks, Tasks und Zuweisungen auf.", {}, async () => {
    try {
      return jsonResult(await client.get("/policies"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_create_policy",
    "Legt eine neue (zunächst leere) Richtlinie an. Checks/Tasks/Zuweisungen danach separat hinzufügen.",
    { name: z.string(), description: z.string().optional() },
    async ({ name, description }) => {
      try {
        return jsonResult(await client.post("/policies", { name, description: description ?? "" }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_update_policy",
    "Ändert Name/Beschreibung einer Richtlinie.",
    { policy_id: z.string(), name: z.string(), description: z.string().optional() },
    async ({ policy_id, name, description }) => {
      try {
        return jsonResult(await client.put(`/policies/${policy_id}`, { name, description: description ?? "" }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_delete_policy",
    "Löscht eine Richtlinie inkl. aller ihrer Checks, Tasks und Zuweisungen.",
    { policy_id: z.string() },
    async ({ policy_id }) => {
      try {
        return jsonResult(await client.delete(`/policies/${policy_id}`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_set_policy_notifications",
    "Setzt den Benachrichtigungs-Bereich einer Richtlinie: Software-Änderungsmeldungen (an/aus, welche Änderungsarten, Ignore-Muster) und Security-Vorfallsarten.",
    {
      policy_id: z.string(),
      software_alerts: z.enum(["on", "off", ""]).optional().describe("leer = wie übergeordnet"),
      software_alert_kinds: z.array(z.string()).optional(),
      software_ignore: z.array(z.string()).optional().describe("Glob-Muster für zu ignorierende Software"),
      security_alert_kinds: z.array(z.string()).optional(),
    },
    async ({ policy_id, software_alerts, software_alert_kinds, software_ignore, security_alert_kinds }) => {
      try {
        return jsonResult(
          await client.put(`/policies/${policy_id}/notifications`, {
            software_alerts: software_alerts ?? "",
            software_alert_kinds: software_alert_kinds ?? [],
            software_ignore: software_ignore ?? [],
            security_alert_kinds: security_alert_kinds ?? [],
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_add_policy_check",
    "Fügt einer Richtlinie einen Check hinzu (z. B. Skript-Check, Dienst-Check, Patch-Check – 'type' und 'config' richten sich nach der Roster-Dokumentation zu Checks & Tasks). Optional mit automatischer Behebung (Skript oder Proxmox-Aktion).",
    {
      policy_id: z.string(),
      name: z.string(),
      type: z.string(),
      config: z.record(z.any()).optional(),
      script_id: z.string().optional(),
      severity: z.string().optional(),
      frequency: z.string().optional(),
      remediation_script_id: z.string().optional(),
    },
    async ({ policy_id, name, type, config, script_id, severity, frequency, remediation_script_id }) => {
      try {
        return jsonResult(
          await client.post(`/policies/${policy_id}/checks`, {
            name,
            type,
            config: config ?? {},
            script_id: script_id ?? null,
            severity: severity ?? "",
            frequency: frequency ?? "",
            remediation_script_id: remediation_script_id ?? null,
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_update_policy_check",
    "Ändert einen bestehenden Policy-Check (gleiche Felder wie beim Anlegen).",
    {
      check_id: z.string(),
      name: z.string(),
      type: z.string(),
      config: z.record(z.any()).optional(),
      script_id: z.string().optional(),
      severity: z.string().optional(),
      frequency: z.string().optional(),
      remediation_script_id: z.string().optional(),
    },
    async ({ check_id, name, type, config, script_id, severity, frequency, remediation_script_id }) => {
      try {
        return jsonResult(
          await client.put(`/checks/${check_id}`, {
            name,
            type,
            config: config ?? {},
            script_id: script_id ?? null,
            severity: severity ?? "",
            frequency: frequency ?? "",
            remediation_script_id: remediation_script_id ?? null,
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_policy_check", "Löscht einen Policy-Check.", { check_id: z.string() }, async ({ check_id }) => {
    try {
      return jsonResult(await client.delete(`/checks/${check_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_add_policy_task",
    "Fügt einer Richtlinie einen wiederkehrenden Task hinzu, der ein Skript nach Zeitplan ausführt (Intervall in Minuten ODER täglich/wochentags um eine feste Uhrzeit).",
    {
      policy_id: z.string(),
      name: z.string(),
      script_id: z.string(),
      schedule_type: z.enum(["interval", "daily"]).optional(),
      interval_minutes: z.number().int().positive().optional(),
      daily_time: z.string().optional().describe("HH:MM, nur bei schedule_type=daily"),
      weekdays: z.string().optional().describe("z. B. '1,2,3,4,5' für Mo–Fr, leer = täglich"),
      frequency: z.string().optional(),
      collect_fields: z.boolean().optional().describe("true = Ausgabe als Custom-Field-Werte übernehmen"),
    },
    async ({ policy_id, name, script_id, schedule_type, interval_minutes, daily_time, weekdays, frequency, collect_fields }) => {
      try {
        return jsonResult(
          await client.post(`/policies/${policy_id}/tasks`, {
            name,
            script_id,
            schedule_type: schedule_type ?? "interval",
            interval_minutes: interval_minutes ?? 0,
            daily_time: daily_time ?? "",
            weekdays: weekdays ?? "",
            frequency: frequency ?? "",
            collect_fields: collect_fields ?? false,
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_policy_task", "Löscht einen Policy-Task.", { task_id: z.string() }, async ({ task_id }) => {
    try {
      return jsonResult(await client.delete(`/tasks/${task_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_add_policy_assignment",
    "Weist eine Richtlinie einer Firma, einem Standort oder einem einzelnen Gerät zu.",
    {
      policy_id: z.string(),
      target_type: z.enum(["client", "site", "device"]),
      target_id: z.string(),
    },
    async ({ policy_id, target_type, target_id }) => {
      try {
        return jsonResult(await client.post(`/policies/${policy_id}/assignments`, { target_type, target_id }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_delete_policy_assignment",
    "Entfernt eine Richtlinien-Zuweisung.",
    { assignment_id: z.string() },
    async ({ assignment_id }) => {
      try {
        return jsonResult(await client.delete(`/assignments/${assignment_id}`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  // --- Skript-Bibliothek ---

  server.tool("roster_list_scripts", "Listet die Skript-Bibliothek auf (Name, Shell, Plattformen, Inhalt).", {}, async () => {
    try {
      return jsonResult(await client.get("/scripts"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_create_script",
    "Legt ein neues Skript in der Bibliothek an.",
    {
      name: z.string(),
      shell: z.enum(["powershell", "shell"]),
      platforms: z.array(z.enum(["windows", "linux", "darwin"])),
      content: z.string(),
      check_only: z.boolean().optional().describe("true = nur für Checks nutzbar (Exit-Code), nicht als eigenständige Aktion"),
    },
    async ({ name, shell, platforms, content, check_only }) => {
      try {
        return jsonResult(await client.post("/scripts", { name, shell, platforms, content, check_only: check_only ?? false }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_update_script",
    "Ändert ein bestehendes Skript.",
    {
      script_id: z.string(),
      name: z.string(),
      shell: z.enum(["powershell", "shell"]),
      platforms: z.array(z.enum(["windows", "linux", "darwin"])),
      content: z.string(),
      check_only: z.boolean().optional(),
    },
    async ({ script_id, name, shell, platforms, content, check_only }) => {
      try {
        return jsonResult(
          await client.put(`/scripts/${script_id}`, { name, shell, platforms, content, check_only: check_only ?? false }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_script", "Löscht ein Skript aus der Bibliothek.", { script_id: z.string() }, async ({ script_id }) => {
    try {
      return jsonResult(await client.delete(`/scripts/${script_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });
}
