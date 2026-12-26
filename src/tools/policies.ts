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
      config: z.record(z.string(), z.any()).optional(),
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
      config: z.record(z.string(), z.any()).optional(),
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

  // --- File-Integrity-Monitoring (FIM) ---

  server.tool(
    "roster_add_fim_rule",
    "Fügt einer Richtlinie eine File-Integrity-Monitoring-Regel hinzu: überwacht einen absoluten Pfad (Unix '/…', Windows 'C:\\…' oder Registry 'HKLM\\…') auf Änderungen (angelegt/geändert/gelöscht/Rechte). Dafür muss in der Richtlinie zusätzlich fim_interval_min über roster_set_policy_notifications/Security gesetzt sein, damit FIM überhaupt läuft.",
    {
      policy_id: z.string(),
      path: z.string(),
      recursive: z.boolean().optional(),
      exclude: z.array(z.string()).optional().describe("Glob-Muster, die trotz Pfad-Treffer ignoriert werden"),
      platforms: z.array(z.enum(["windows", "linux", "darwin"])).optional().describe("leer = alle Plattformen"),
      alert: z.boolean().optional().describe("Standard true: Änderungen erzeugen einen Security-Vorfall"),
    },
    async ({ policy_id, path, recursive, exclude, platforms, alert }) => {
      try {
        return jsonResult(
          await client.post(`/policies/${policy_id}/fim`, {
            path,
            recursive: recursive ?? false,
            exclude: exclude ?? [],
            platforms: platforms ?? [],
            alert: alert ?? true,
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_update_fim_rule",
    "Ändert eine bestehende FIM-Regel (gleiche Felder wie beim Anlegen).",
    {
      rule_id: z.string(),
      path: z.string(),
      recursive: z.boolean().optional(),
      exclude: z.array(z.string()).optional(),
      platforms: z.array(z.enum(["windows", "linux", "darwin"])).optional(),
      alert: z.boolean().optional(),
    },
    async ({ rule_id, path, recursive, exclude, platforms, alert }) => {
      try {
        return jsonResult(
          await client.put(`/fim/${rule_id}`, {
            path,
            recursive: recursive ?? false,
            exclude: exclude ?? [],
            platforms: platforms ?? [],
            alert: alert ?? true,
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_delete_fim_rule", "Löscht eine FIM-Regel aus einer Richtlinie.", { rule_id: z.string() }, async ({ rule_id }) => {
    try {
      return jsonResult(await client.delete(`/fim/${rule_id}`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_set_policy_security",
    "Ändert den Bereich 'Sicherheitsüberwachung' einer Richtlinie: FIM-Intervall (Minuten, 5–1440 – Pflicht, damit FIM-Regeln überhaupt laufen), Anmeldungen überwachen, Rootkit-Prüfung samt Ausnahmeliste, Systemzustand überwachen, Compliance-Baseline. Nicht angegebene Felder behalten ihren aktuellen Wert (auch deaktivierte Compliance-Regeln); die Ausnahmeliste wird, wenn angegeben, vollständig ersetzt.",
    {
      policy_id: z.string(),
      fim_interval_min: z.number().int().min(5).max(1440).optional().describe("Standard: aktueller Wert der Richtlinie"),
      fim_whodata: z.boolean().optional().describe("Linux: auditd-gestützt erfassen, wer/welcher Prozess die Änderung machte"),
      auth_monitor: z.boolean().optional(),
      rootcheck: z.boolean().optional(),
      rootcheck_ignore: z
        .array(z.string())
        .optional()
        .describe(
          "Rootkit-Prüfung: Glob-Muster gegen den Fund-Namen (z. B. Interface-Namen wie 'fwln*', 'fwpr*'), deren Funde ausgenommen werden. Ersetzt die bisherige Liste; leeres Array leert sie.",
        ),
      state_monitor: z.boolean().optional(),
      compliance_enabled: z.boolean().optional(),
      compliance_profile: z.enum(["server", "workstation"]).optional(),
      compliance_interval_h: z.number().int().min(1).max(168).optional(),
    },
    async ({ policy_id, ...changes }) => {
      try {
        // Die API ersetzt den ganzen Block; deshalb zuerst den aktuellen Stand lesen und
        // nur die übergebenen Felder überschreiben, statt nicht genannte Schalter zurückzusetzen.
        const policies = (await client.get("/policies")) as Array<{ id: string; security?: Record<string, unknown> }>;
        const policy = policies.find((p) => p.id === policy_id);
        if (!policy) {
          throw new Error(`Richtlinie ${policy_id} nicht gefunden`);
        }
        const current = policy.security ?? {};
        const merged: Record<string, unknown> = { ...current };
        for (const [key, value] of Object.entries(changes)) {
          if (value !== undefined) {
            merged[key] = value;
          }
        }
        merged.compliance_disabled = merged.compliance_disabled ?? [];
        merged.rootcheck_ignore = merged.rootcheck_ignore ?? [];
        if (merged.fim_interval_min === undefined) {
          throw new Error("fim_interval_min fehlt und die Richtlinie hat noch keinen Wert");
        }
        return jsonResult(await client.put(`/policies/${policy_id}/security`, merged));
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}
