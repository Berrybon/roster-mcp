# Security Policy

[English](#english) | [Deutsch](#deutsch)

---

<a id="english"></a>
## English

### This project's security model

`roster-mcp` has **no auth layer of its own**. It forwards every tool call
1:1 with the configured bearer token to the Roster API — permissions,
visibility and data scope come entirely from the role of the Roster user that
token belongs to, and are enforced server-side by Roster itself (not by this
project).

In practice this means:

- Whoever knows `ROSTER_API_TOKEN` has **exactly** the permissions of that
  Roster user — no more, no less. For this MCP server a dedicated user with
  as narrow a [role](https://github.com/boonkerz/roster/blob/master/docs/features/permissions.md)
  as possible is explicitly recommended instead of an admin token (see
  README).
- The token always expires (freely chosen when it is created in Roster,
  default 90 days, maximum 1 year) — there is no permanently valid token.
- This server never logs or stores the token anywhere except in process
  memory at runtime; it is sent only via `Authorization: Bearer` to the
  instance configured in `ROSTER_URL`.
- Enrollment tokens created via `roster_create_enrollment_token` allow
  enrolling new agents and — just like in Roster itself — are returned in
  plaintext only once.

Anyone connecting this server to a model through Claude or another MCP client
should be aware that the model can then (depending on the token's role)
change policies, run scripts, or reboot devices.

### Reporting a vulnerability

Please **do not** open a public issue for security problems that could be
exploited before a fix is available (for example token leaks caused by this
project, SSRF via `ROSTER_URL`, or ways to bypass Roster's own permission
checks through this MCP server).

Report them privately through GitHub instead:

**[Report a vulnerability](https://github.com/Berrybon/roster-mcp/security/advisories/new)**
(Security tab → *Report a vulnerability*)

Please include the affected version or commit, file and line references if
you have them, the impact, and steps to reproduce.

Vulnerabilities in Roster itself (the server, not this client) should be
reported directly to
[boonkerz/roster](https://github.com/boonkerz/roster/security/advisories/new).

Low-severity hardening suggestions may be filed as regular issues.

### Supported versions

Only the latest version on `main` receives security fixes.

---

<a id="deutsch"></a>
## Deutsch

### Sicherheitsmodell dieses Projekts

`roster-mcp` hat **keinen eigenen Auth-Layer**. Er reicht jeden Tool-Aufruf 1:1
mit dem konfigurierten Bearer-Token an die Roster-API weiter – Rechte,
Sichtbarkeit und Datenbereich kommen vollständig von der Rolle des
Roster-Benutzers, dem dieses Token gehört, und werden von Roster selbst
serverseitig durchgesetzt (nicht von diesem Projekt).

Das bedeutet in der Praxis:

- Wer `ROSTER_API_TOKEN` kennt, hat **genau** die Rechte des zugehörigen
  Roster-Benutzers – nicht mehr, aber auch nicht weniger. Für diesen
  MCP-Server wird ausdrücklich ein eigener Benutzer mit einer möglichst engen
  [Rolle](https://github.com/boonkerz/roster/blob/master/docs/features/permissions.de.md)
  statt eines Admin-Tokens empfohlen (siehe README).
- Das Token läuft immer ab (in Roster beim Erzeugen frei wählbar, Standard
  90 Tage, maximal 1 Jahr) – es gibt kein dauerhaft gültiges Token.
- Dieser Server protokolliert/speichert das Token nirgends selbst außer im
  Prozessspeicher zur Laufzeit; es wird ausschließlich per `Authorization:
  Bearer` an die in `ROSTER_URL` konfigurierte Instanz gesendet.
- Enrollment-Tokens, die über `roster_create_enrollment_token` erzeugt werden,
  erlauben das Einbinden neuer Agenten und werden – wie bei Roster selbst –
  nur einmalig im Klartext zurückgegeben.

Wer diesen Server über Claude oder einen anderen MCP-Client an ein Modell
anbindet, sollte sich bewusst sein, dass das Modell damit (je nach Rolle des
Tokens) Richtlinien ändern, Skripte ausführen oder Geräte neu starten kann.

### Eine Schwachstelle melden

Bitte **kein öffentliches Issue** für Sicherheitsprobleme öffnen, die vor
einem Fix ausnutzbar wären (z. B. Token-Leaks durch dieses Projekt, SSRF über
`ROSTER_URL`, oder Wege, Rosters eigene Berechtigungsprüfung über diesen
MCP-Server zu umgehen).

Stattdessen privat über GitHub melden:

**[Schwachstelle melden](https://github.com/Berrybon/roster-mcp/security/advisories/new)**
(Security-Tab → *Report a vulnerability*)

Bitte betroffene Version/Commit, Datei- und Zeilenangaben falls vorhanden,
die Auswirkung und Schritte zur Reproduktion angeben.

Schwachstellen in Roster selbst (dem Server, nicht diesem Client) bitte direkt
bei [boonkerz/roster](https://github.com/boonkerz/roster/security/advisories/new)
melden.

Geringschwere Hardening-Vorschläge gerne als normales Issue.

### Unterstützte Versionen

Nur die jeweils neueste Version auf `main` erhält Sicherheitsfixes.
