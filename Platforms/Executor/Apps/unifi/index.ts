import {
  ProviderError,
  decodeJson,
  defineApp,
  defineProvider,
  header,
  object,
  secrets,
  string,
} from "apps";
import { liveOpenapiRouter } from "apps/openapi";

// Ahsoka Gateway, as Site Manager's host list names it. Every request goes through
// Ubiquiti's cloud connector, so the app never needs to reach the home network.
// The deployed app holds the real ID; it starts with the console's MAC address, which records withhold.
const CONSOLE_ID = "<console-id>";
const BASE_URL = `https://api.ui.com/v1/connector/consoles/${CONSOLE_ID}/proxy/network/integration`;
// Pinned to the Network application version the gateway runs (11.1.61 on 2026-12-09).
const SPEC_URL = "https://developer.ui.com/network/v11.1.61/openapi.json";

const ui = defineProvider({
  name: "UniFi API",
  hosts: ["api.ui.com"],
  auth: {
    apiKey: secrets({
      label: "UniFi API key",
      guide: `
        Use a UniFi API key with the **Network** scope. The app reaches the gateway through
        Ubiquiti's cloud connector at api.ui.com, so the key must belong to the account that
        owns the console.
      `,
      fields: object({
        key: string({
          title: "API key",
          description:
            "Create one at [unifi.ui.com](https://unifi.ui.com) under **API**, with the Network scope.",
        }),
      }),
      request: ({ key }) => header("x-api-key", key),
    }),
  },
  async health({ account, fetch, signal }) {
    const response = await fetch(`${BASE_URL}/v1/info`, {
      signal,
      headers: { ...account.headers(), accept: "application/json" },
    });
    if (response.status === 403)
      throw new Error(
        "UniFi refused this key for the console. Check that it has the Network scope and belongs to the console's owner.",
      );
    if (response.status === 401) throw new ProviderError({ reason: "unauthorized", status: 401 });
    const info = await decodeJson(response, object({ applicationVersion: string() }));
    return { accountInfo: { displayName: `Ahsoka Gateway · Network ${info.applicationVersion}` } };
  },
});

// UniFi logo, from Executor's catalog entry for UniFi.
const UNIFI_ICON = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIiB2aWV3Qm94PSIwIDAgMTAyNCAxMDI0Ij48Y2lyY2xlIGN4PSI1MTIiIGN5PSI1MTIiIHI9IjUxMiIgc3R5bGU9ImZpbGw6IzA1NTljOSIvPjxwYXRoIGQ9Ik01ODguNiAzODVxMC0zMS40OSAyMC43Mi01OC41NHQxMDcuNjgtMjdWNTE4bC05LjkxIDMxLjkzYTIxMyAyMTMgMCAwIDEtMTguOTIgNDMuNjkgMTQ0LjggMTQ0LjggMCAwIDEtMjYuNTggMzMuNDkgMTM2LjYgMTM2LjYgMCAwIDEtMzQuNDYgMjMuMjlBMTc1LjggMTc1LjggMCAwIDEgNTg1IDY2My45M2EyMTcuNSAyMTcuNSAwIDAgMCAzLjYxLTM4LjU4ek0zODQgMzI0LjJoMjUuNjlWMzQ5SDM4NHptMjUuNjkgMzcuNjloMjUuNzF2MjQuODVoLTI1LjY3ek0zODQgMzkzLjM4aDI1Ljd2MjQuODVIMzg0em0tMjUuNjcgMzcuMjdIMzg0djI1LjI3aC0yNS42NHpNMzA3IDI5OC45MmgyNS42N3YyNS4yOEgzMDd6bTEyOC40IDMyNi40M3EwIDMyLjM3IDExLjk0IDU2LjMzdDI2LjM3IDM5LjkxcTE0LjQgMTYgMjYuMzUgMjMuNzRsMTEuOTQgNy43NXEtNDguMTkgMC04Ni4yNy0xMy41MnQtNjQuNDQtMzcuN2ExNjMuMiAxNjMuMiAwIDAgMS00MC4zMi01N3EtMTQtMzIuODQtMTQtNzFWMzY4LjExaDI1LjY3VjUwNS42aDI1Ljd2LTI0LjgzSDM4NHY1NS40M2gyNS42OXYtOTMuMTNoMjUuNzF6bTk0LjYgNTEuODlxMzUuNiAxLjMyIDY1LjM0LTUuMzNhMTYzLjIgMTYzLjIgMCAwIDAgNTMuMzgtMjIgMTQ4LjkgMTQ4LjkgMCAwIDAgNDAuNzgtMzkuNDhxMTcuMTItMjQuMTUgMjcuNDgtNTcuODd2MjEuMzRxMCAzNi4zNy0xMi4zOSA2Ny42NGExNTkuNiAxNTkuNiAwIDAgMS0zNi4yOCA1NXEtMjMuODcgMjMuNzQtNTguMTIgMzguMzd0LTc3LjkyIDE3LjI5bC0xNS4zMy04cS0xLjc5LTEuMzItMjkuNzMtMjMuMjl0LTM4LjMtNjYuM2ExNTEuOCAxNTEuOCAwIDAgMCAzNS4zOCAxNS4zcTIwLjA1IDYgNDUuNzEgNy4zM00zNTguMzYgMzQ5LjQ3aDI1LjI0djI0Ljg1aC0yNS4yNHoiIHN0eWxlPSJmaWxsOiNmZmYiLz48L3N2Zz4=";

const requirements = {
  app: { accounts: { unifi: ui } },
  icons: [{ src: UNIFI_ICON, mimeType: "image/svg+xml" }],
};

export default defineApp(requirements, async (ctx) => ({
  tools: liveOpenapiRouter({
    source: { url: SPEC_URL },
    allowedOrigin: "https://api.ui.com",
    baseUrl: BASE_URL,
    securitySchemes: {
      apiKey: { type: "apiKey", in: "header", name: "X-API-KEY" },
    },
    fallbackSecurity: [{ apiKey: [] }],
    methods: { apiKey: [{ scheme: "apiKey", field: "key", part: "value", prefix: "" }] },
    oauth: [],
    cache: ctx.cache,
    fetch: ctx.fetch,
    signal: ctx.signal,
    account: ctx.app.accounts.unifi,
  }),
}));
