# roster-mcp

[English](#english) | [Deutsch](#deutsch)

---

<a id="english"></a>
## English

An [MCP](https://modelcontextprotocol.io) server for [Roster](https://github.com/boonkerz/roster),
the self-hosted RMM platform (Windows/Linux/macOS, inventory & remote
management). Connects Claude (or any other MCP client) via stdio to a running
Roster instance: read the device inventory, create and maintain
policies/scripts/flows, and trigger a curated set of "safe" device actions
(run script/task/check, scan/install updates, reboot, Wake-on-LAN).

This project is an independent client and not part of `boonkerz/roster`.

### Security model

There is **no separate auth layer** in this MCP server — it uses Roster's own
user API token system:

- An API token is created in Roster under **Settings → My account → API
  tokens**, with an **adjustable expiry** (default 90 days, maximum 1 year).
  Expired or revoked tokens stop working.
- The token has exactly the permissions and data scope (companies/sites) of
  the user it belongs to — **enforced server-side**, not just hidden in the
  UI. A technician token sees no admin settings; an account restricted to one
  site sees no other sites.
- Passwords/password hashes are never returned by the Roster API at all
  (hard-excluded server-side).

**Recommendation:** Create a dedicated Roster user with its own, as narrow as
possible [role](https://github.com/boonkerz/roster/blob/master/docs/features/permissions.md)
for this MCP server instead of using an admin token — especially if the MCP
server is used by an agent without confirmation prompts.

### Setup

```bash
npm install
npm run build
```

```bash
cp .env.example .env
# fill in .env: ROSTER_URL + ROSTER_API_TOKEN
```

#### Register as an MCP server (Claude Desktop / Claude Code)

```json
{
  "mcpServers": {
    "roster": {
      "command": "node",
      "args": ["/path/to/roster-mcp/dist/index.js"],
      "env": {
        "ROSTER_URL": "https://rmm.example.com",
        "ROSTER_API_TOKEN": "..."
      }
    }
  }
}
```

### Tools (selection)

| Area | Examples |
| --- | --- |
| Inventory (read) | `roster_list_devices`, `roster_get_device`, `roster_client_tree`, `roster_list_groups` |
| Policies | `roster_list_policies`, `roster_create_policy`, `roster_add_policy_check`, `roster_add_policy_task`, `roster_add_policy_assignment` |
| Scripts | `roster_list_scripts`, `roster_create_script`, `roster_update_script` |
| Safe device actions | `roster_run_script_on_device`, `roster_scan_updates`, `roster_install_updates`, `roster_reboot_device`, `roster_wake_device` |
| Patches/compliance/CVE | `roster_patches_summary`, `roster_fleet_compliance`, `roster_fleet_vulnerabilities` |
| Security monitoring | `roster_security_summary`, `roster_list_security_incidents`, `roster_fim_fleet`, `roster_threat_lookup` |
| Flows (automation) | `roster_list_flows`, `roster_save_flow`, `roster_start_flow_run` |
| Operations | `roster_list_todos`, `roster_create_maintenance`, `roster_health_report`, `roster_audit_log` |
| Administration | `roster_list_users`, `roster_create_role`, `roster_create_enrollment_token` |

Full list: `tools/list` after startup, or the `src/tools/*.ts` files.

### Version 2 (deliberately not included yet)

- Risky single-device/remote-access actions: terminal, remote desktop, kill
  processes, control services, lock users, browse/write filesystem, revoke
  device.
- Bulk actions across multiple devices/sites/"all" at once (script, reboot,
  update installation) — too much potential for damage for an agent acting
  without confirmation.
- Auth/settings configuration (LDAP/OIDC/2FA settings, alert channels) — some
  of these hold secrets (bind password, client secret, webhook URLs).
- HTTP/SSE transport for remote access/multiple clients (stdio only, local,
  for now).

### License

MIT

---

<a id="deutsch"></a>
## Deutsch

Ein [MCP](https://modelcontextprotocol.io)-Server für [Roster](https://github.com/boonkerz/roster),
die selbst gehostete RMM-Plattform (Windows/Linux/macOS, Inventar & Fernwartung).
Verbindet Claude (oder jeden anderen MCP-Client) per stdio mit einer laufenden
Roster-Instanz: Geräte-Inventar lesen, Richtlinien/Skripte/Flows anlegen und
pflegen, sowie eine ausgewählte Menge "sicherer" Geräte-Aktionen anstoßen
(Skript/Task/Check ausführen, Updates scannen/installieren, Neustart,
Wake-on-LAN).

Dieses Projekt ist ein unabhängiger Client und kein Teil von `boonkerz/roster`.

### Sicherheitsmodell

Es gibt **keinen eigenen Auth-Layer** in diesem MCP-Server – er nutzt Rosters
eigenes User-API-Token-System:

- Ein API-Token wird in Roster unter **Einstellungen → Mein Konto → API-Tokens**
  erzeugt, mit **einstellbarer Ablaufzeit** (Standard 90 Tage, maximal 1 Jahr).
  Abgelaufene oder widerrufene Tokens funktionieren nicht mehr.
- Das Token hat exakt die Rechte und den Datenbereich (Firmen/Standorte) des
  Benutzers, dem es gehört – **serverseitig durchgesetzt**, nicht nur in der
  Oberfläche versteckt. Ein Techniker-Token sieht keine Admin-Einstellungen,
  ein auf einen Standort begrenztes Konto sieht keine anderen Standorte.
- Passwörter/Passwort-Hashes werden von der Roster-API grundsätzlich nie
  ausgegeben (serverseitig fest ausgeschlossen).

**Empfehlung:** Für diesen MCP-Server einen eigenen Roster-Benutzer mit einer
eigenen, möglichst engen [Rolle](https://github.com/boonkerz/roster/blob/master/docs/features/permissions.de.md)
anlegen statt ein Admin-Token zu verwenden – insbesondere wenn der MCP-Server
von einem Agenten ohne Rückfrage genutzt wird.

### Setup

```bash
npm install
npm run build
```

```bash
cp .env.example .env
# .env ausfüllen: ROSTER_URL + ROSTER_API_TOKEN
```

#### Als MCP-Server eintragen (Claude Desktop / Claude Code)

```json
{
  "mcpServers": {
    "roster": {
      "command": "node",
      "args": ["/pfad/zu/roster-mcp/dist/index.js"],
      "env": {
        "ROSTER_URL": "https://rmm.example.com",
        "ROSTER_API_TOKEN": "..."
      }
    }
  }
}
```

### Werkzeuge (Auswahl)

| Bereich | Beispiele |
| --- | --- |
| Inventar (lesend) | `roster_list_devices`, `roster_get_device`, `roster_client_tree`, `roster_list_groups` |
| Richtlinien | `roster_list_policies`, `roster_create_policy`, `roster_add_policy_check`, `roster_add_policy_task`, `roster_add_policy_assignment` |
| Skripte | `roster_list_scripts`, `roster_create_script`, `roster_update_script` |
| Sichere Geräte-Aktionen | `roster_run_script_on_device`, `roster_scan_updates`, `roster_install_updates`, `roster_reboot_device`, `roster_wake_device` |
| Patches/Compliance/CVE | `roster_patches_summary`, `roster_fleet_compliance`, `roster_fleet_vulnerabilities` |
| Security-Monitoring | `roster_security_summary`, `roster_list_security_incidents`, `roster_fim_fleet`, `roster_threat_lookup` |
| Flows (Automatisierung) | `roster_list_flows`, `roster_save_flow`, `roster_start_flow_run` |
| Betrieb | `roster_list_todos`, `roster_create_maintenance`, `roster_health_report`, `roster_audit_log` |
| Verwaltung | `roster_list_users`, `roster_create_role`, `roster_create_enrollment_token` |

Vollständige Liste: `tools/list` nach dem Start, oder die `src/tools/*.ts`-Dateien.

### Version 2 (bewusst noch nicht enthalten)

- Riskante Einzel-/Fernzugriffs-Aktionen: Terminal, Remote-Desktop, Prozesse
  killen, Dienste steuern, Nutzer sperren, Dateisystem browsen/schreiben,
  Gerät widerrufen.
- Bulk-Aktionen über mehrere Geräte/Standorte/"alle" gleichzeitig (Skript,
  Neustart, Update-Installation) – zu hohes Schadenspotenzial für einen
  Agenten ohne Rückfrage.
- Auth-/Settings-Konfiguration (LDAP/OIDC/2FA-Einstellungen, Alarm-Kanäle) –
  enthalten teils Secrets (Bind-Passwort, Client-Secret, Webhook-URLs).
- HTTP/SSE-Transport für Fernzugriff/mehrere Clients (aktuell nur stdio,
  lokal).

### Lizenz

MIT
