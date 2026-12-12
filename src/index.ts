#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { RosterClient } from "./client.js";
import { registerDeviceTools } from "./tools/devices.js";
import { registerPolicyTools } from "./tools/policies.js";
import { registerActionTools } from "./tools/actions.js";
import { registerSecurityTools } from "./tools/security.js";
import { registerPatchTools } from "./tools/patches.js";
import { registerFlowTools } from "./tools/flows.js";
import { registerOperationsTools } from "./tools/operations.js";

const baseUrl = process.env.ROSTER_URL;
const token = process.env.ROSTER_API_TOKEN;

if (!baseUrl || !token) {
  console.error(
    "roster-mcp: ROSTER_URL und ROSTER_API_TOKEN müssen gesetzt sein.\n" +
      "ROSTER_URL=https://deine-roster-instanz.example\n" +
      "ROSTER_API_TOKEN=<in Roster unter Einstellungen -> Mein Konto -> API-Tokens erzeugt>",
  );
  process.exit(1);
}

const client = new RosterClient({ baseUrl, token });

const server = new McpServer({
  name: "roster-mcp",
  version: "0.1.0",
});

registerDeviceTools(server, client);
registerPolicyTools(server, client);
registerActionTools(server, client);
registerSecurityTools(server, client);
registerPatchTools(server, client);
registerFlowTools(server, client);
registerOperationsTools(server, client);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("roster-mcp: bereit (stdio), verbunden mit " + baseUrl);
