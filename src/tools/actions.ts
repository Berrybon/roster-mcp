import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RosterClient } from "../client.js";
import { jsonResult, errorResult } from "../result.js";

/**
 * "Sichere" Geräte-Aktionen: stoßen einen Befehl beim Agenten an (asynchron,
 * per Queue) und liefern nur eine command_id zurück – kein destruktiver
 * Zugriff wie Prozesse killen, Dienste steuern, Terminal/Fernsteuerung oder
 * Nutzer sperren. Das bleibt bewusst außen vor (Version 2).
 */
export function registerActionTools(server: McpServer, client: RosterClient) {
  server.tool(
    "roster_run_script_on_device",
    "Führt ein Skript aus der Bibliothek sofort auf einem Gerät aus (asynchron – Ergebnis später per roster_device_history/roster_get_device prüfen).",
    { device_id: z.string(), script_id: z.string() },
    async ({ device_id, script_id }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/run`, { script_id }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_run_check_on_device",
    "Führt einen Policy-Check sofort erneut auf einem Gerät aus.",
    { device_id: z.string(), check_id: z.string() },
    async ({ device_id, check_id }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/checks/${check_id}/run`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_run_task_on_device",
    "Startet einen Policy-Task sofort auf einem Gerät, statt auf den nächsten Zeitplan zu warten.",
    { device_id: z.string(), task_id: z.string() },
    async ({ device_id, task_id }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/tasks/${task_id}/run`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_scan_updates",
    "Stößt einen OS-Update-Scan auf einem Gerät an.",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/scan-updates`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_install_updates",
    "Installiert ausstehende OS-Updates auf einem Gerät. Ohne Angaben: alle Updates (apt full-upgrade bzw. Äquivalent). approved=true beschränkt auf bereits genehmigte Patches, security_only=true auf Sicherheits-Updates.",
    {
      device_id: z.string(),
      approved: z.boolean().optional(),
      security_only: z.boolean().optional(),
      apt_mode: z.enum(["safe", "full"]).optional().describe("nur Linux/apt: safe = konservatives 'apt upgrade'"),
      phased: z.boolean().optional().describe("Ubuntu: per Phasing zurückgestellte Updates mitnehmen"),
    },
    async ({ device_id, approved, security_only, apt_mode, phased }) => {
      try {
        return jsonResult(
          await client.post(`/devices/${device_id}/install-updates`, {
            approved: approved ?? false,
            security_only: security_only ?? false,
            apt_mode: apt_mode === "safe" ? "safe" : "",
            phased: phased ?? false,
          }),
        );
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_approve_patch",
    "Genehmigt (oder widerruft die Genehmigung) eines einzelnen Patches/Updates für ein Gerät – steuert, was bei 'nur genehmigte installieren' mitgenommen wird.",
    { device_id: z.string(), name: z.string(), approved: z.boolean() },
    async ({ device_id, name, approved }) => {
      try {
        return jsonResult(await client.put(`/devices/${device_id}/patches/approve`, { name, approved }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_reboot_device",
    "Startet ein Gerät neu (asynchron eingereiht).",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/reboot`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "roster_wake_device",
    "Weckt ein offline Gerät per Wake-on-LAN – ein online Nachbar am selben Standort sendet das Magic Packet.",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/wake`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}
