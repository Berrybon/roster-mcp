import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RosterClient } from "../client.js";
import { jsonResult, errorResult } from "../result.js";

/** Security-Monitoring: Fleet- und Geräte-Sicht auf Vorfälle, FIM, Bedrohungen, IP-Blocks. */
export function registerSecurityTools(server: McpServer, client: RosterClient) {
  server.tool("roster_security_summary", "Übersicht über den Security-Status der gesamten Flotte.", {}, async () => {
    try {
      return jsonResult(await client.get("/security/summary"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_list_security_incidents",
    "Listet Security-Vorfälle flottenweit auf (optional nach Status/Art filterbar über query).",
    { query: z.record(z.string(), z.string()).optional().describe("z. B. {status: 'open'}") },
    async ({ query }) => {
      try {
        return jsonResult(await client.get("/security/incidents", query));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_security_incident_kinds", "Listet die bekannten Vorfallsarten (Taxonomie) auf.", {}, async () => {
    try {
      return jsonResult(await client.get("/security/kinds"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_set_incident_status",
    "Setzt den Status eines Security-Vorfalls (z. B. 'acknowledged', 'resolved').",
    { incident_id: z.string(), status: z.string() },
    async ({ incident_id, status }) => {
      try {
        return jsonResult(await client.put(`/security/incidents/${incident_id}`, { status }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_fim_fleet", "File-Integrity-Monitoring: Übersicht flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/security/fim"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_fim", "File-Integrity-Monitoring-Treffer eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/fim`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_security_auth_events", "Login-/Auth-Events flottenweit (z. B. fehlgeschlagene Anmeldungen).", {}, async () => {
    try {
      return jsonResult(await client.get("/security/auth-events"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_auth_events", "Login-/Auth-Events eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/auth-events`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_security_ip_blocks", "Aktuell geblockte IPs flottenweit (Autoblock bei Brute-Force etc.).", {}, async () => {
    try {
      return jsonResult(await client.get("/security/blocks"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_device_ip_blocks", "Aktuell geblockte IPs auf einem einzelnen Gerät.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/blocks`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_unblock_ip",
    "Hebt einen automatischen IP-Block auf einem Gerät auf.",
    { device_id: z.string(), ip: z.string() },
    async ({ device_id, ip }) => {
      try {
        return jsonResult(await client.post(`/devices/${device_id}/unblock-ip`, { ip }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_threat_status", "Status des Threat-Intel-Feeds (Bedrohungsdatenbank).", {}, async () => {
    try {
      return jsonResult(await client.get("/security/threat"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_threat_lookup", "Schlägt einen Indikator (Hash/IP/Domain) im Threat-Intel-Feed nach.", { indicator: z.string() }, async ({ indicator }) => {
    try {
      return jsonResult(await client.get("/security/threat/lookup", { q: indicator }));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_rootcheck_now", "Stößt sofort einen Rootkit-/Integritäts-Check auf einem Gerät an.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.post(`/devices/${device_id}/rootcheck`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_device_security_monitoring",
    "Gesamtbild des Security-Monitorings eines Geräts (FIM, Rootcheck, AV-Status, Firewall, ...).",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.get(`/devices/${device_id}/security-monitoring`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_device_incidents", "Security-Vorfälle eines einzelnen Geräts.", { device_id: z.string() }, async ({ device_id }) => {
    try {
      return jsonResult(await client.get(`/devices/${device_id}/incidents`));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool("roster_fleet_container_vulnerabilities", "Container-Schwachstellen (Image-Scans) flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/container-vulnerabilities"));
    } catch (err) {
      return errorResult(err);
    }
  });

  server.tool(
    "roster_device_container_vulnerabilities",
    "Container-Schwachstellen (Image-Scans) eines einzelnen Geräts.",
    { device_id: z.string() },
    async ({ device_id }) => {
      try {
        return jsonResult(await client.get(`/devices/${device_id}/container-vulnerabilities`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool("roster_fleet_containers", "Laufende Container flottenweit.", {}, async () => {
    try {
      return jsonResult(await client.get("/security/containers"));
    } catch (err) {
      return errorResult(err);
    }
  });
}
