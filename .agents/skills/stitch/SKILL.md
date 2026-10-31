---
name: stitch-connector
description: Expert skill to seamlessly connect, inspect, and extract UI screens, canvas labels, HTML code, and design assets from Google Stitch MCP for Karizma Middle East (Project ID 1201523161346522042).
---

# Google Stitch Connector & Inspector Skill

This skill provides autonomous coding agents with the exact procedural instructions, environment setup, and API recipes needed to interact directly with the Google Stitch project for **Karizma Middle East** without authentication failures or token waste.

---

## 1. Project Invariants
* **Stitch Project ID**: `1201523161346522042`
* **Google Cloud Project**: `gen-lang-client-0592091168`
* **Local CloudSDK Config Path**: `C:\Users\HP\.stitch-mcp\config`
* **Local CloudSDK Bin Path**: `C:\Users\HP\.stitch-mcp\google-cloud-sdk\bin`
* **Stitch MCP Endpoint**: `https://stitch.googleapis.com/mcp`

---

## 2. Environment Variables & Authentication

Before running any Stitch command or making API requests, the environment MUST be configured with these exact variables:

```powershell
$env:CLOUDSDK_CONFIG = "C:\Users\HP\.stitch-mcp\config"
$env:PATH = "C:\Users\HP\.stitch-mcp\google-cloud-sdk\bin;$env:PATH"
$env:GOOGLE_CLOUD_PROJECT = "gen-lang-client-0592091168"
$env:STITCH_ACCESS_TOKEN = (gcloud auth print-access-token).Trim()
```

> [!IMPORTANT]
> The Stitch SDK validates authentication using `GOOGLE_CLOUD_PROJECT` (for quota/billing) and `STITCH_ACCESS_TOKEN`. Both are mandatory. If either is missing, the tool returns `Authentication failed. Provide either 'apiKey' OR ('accessToken' + 'projectId')`.

---

## 3. Fast Programmatic API Access (Recommended)

To avoid terminal TUI (Ink) errors with raw mode, agents should query the Stitch MCP endpoint directly via Node.js:

### Recipe A: Inspect All Canvas Screens & User Labels (`get_project`)
On the Stitch canvas, the human designer gave custom frame labels (e.g., `dedicated_porduct_page`, `home_page`, `checkout_page`) and starred them (`isFavourite: true`). These live in `raw.screenInstances`:

```javascript
const token = process.env.STITCH_ACCESS_TOKEN;
const res = await fetch('https://stitch.googleapis.com/mcp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token,
    'X-Goog-User-Project': 'gen-lang-client-0592091168'
  },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'get_project',
      arguments: { name: 'projects/1201523161346522042' }
    }
  })
});

const data = await res.json();
const raw = JSON.parse(data.result?.content?.[0]?.text || '{}');
const instances = raw.screenInstances || [];

// Filter for active, visible starred screens on the main canvas (x < 90000)
const starredScreens = instances.filter(s => s.isFavourite && !s.hidden && s.x < 90000);
console.log(starredScreens.map(s => ({ label: s.label, id: s.id, screen: s.sourceScreen })));
```

---

### Recipe B: Get Specific Screen HTML / Code (`get_screen`)
To fetch the rendered HTML or markdown spec for any screen:

```javascript
const token = process.env.STITCH_ACCESS_TOKEN;
const screenId = '471ee07992da487e8a2060f3e3c81c55'; // or full resource name

const res = await fetch('https://stitch.googleapis.com/mcp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token,
    'X-Goog-User-Project': 'gen-lang-client-0592091168'
  },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'get_screen',
      arguments: { name: `projects/1201523161346522042/screens/${screenId}` }
    }
  })
});

const data = await res.json();
const screen = JSON.parse(data.result?.content?.[0]?.text || '{}');
const downloadUrl = screen.htmlCode?.downloadUrl;

// Download the raw HTML/CSS/markdown text directly from the signed URL:
if (downloadUrl) {
  const codeRes = await fetch(downloadUrl);
  const code = await codeRes.text();
  console.log('Downloaded screen length:', code.length);
}
```

---

## 4. Local Web Server Preview (`serve`)
To run a local web server displaying all screens for previewing:

```powershell
$env:CLOUDSDK_CONFIG = "C:\Users\HP\.stitch-mcp\config"
$env:PATH = "C:\Users\HP\.stitch-mcp\google-cloud-sdk\bin;$env:PATH"
$env:GOOGLE_CLOUD_PROJECT = "gen-lang-client-0592091168"
$env:STITCH_ACCESS_TOKEN = (gcloud auth print-access-token).Trim()

npx -y @_davideast/stitch-mcp serve -p 1201523161346522042
```

---

## 5. Key Pitfalls & Invariant Rules
1. **Never run `screens` in non-interactive shell**: `stitch-mcp screens` uses an Ink terminal UI that requires an interactive TTY (`process.stdin.setRawMode`). In background agent tasks, this errors out. Use `get_project` or `list_screens` via Node.js instead.
2. **Ignore Shadow Copies ($X > 90000$)**: Screen IDs ending in `-1790436289395` or located at $X > 90000$ are automated Stitch canvas backup copies. The primary, active screens are strictly located in the range $X: 10000$ to $55000$.
3. **Parse `content[0].text`**: MCP responses wrap the payload in `{ result: { content: [{ type: 'text', text: '<JSON_STRING>' }] } }`. Always parse `content[0].text` to obtain the actual object.
