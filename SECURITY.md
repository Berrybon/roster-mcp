# Security Policy

## Sicherheitsmodell dieses Projekts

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

## Eine Schwachstelle melden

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

## Unterstützte Versionen

Nur die jeweils neueste Version auf `main` erhält Sicherheitsfixes.
