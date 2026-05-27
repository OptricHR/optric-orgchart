# OPTRIC Org Chart — Project Spec

## Goal

Build a web application that displays a unified, interactive org chart for OPTRIC,
pulling employee data from multiple HR systems and refreshing daily.

## Data sources

1. **Rippling — YS Innovation** (API)
2. **Rippling — Firefly** (API)
3. **Rippling — NetSpark** (API)
4. **Tellennium** (CSV upload, weekly — sunsetting January 1 when it migrates into Rippling)

Each Rippling instance has its own API token, stored as separate env vars:
- `RIPPLING_YS_TOKEN`
- `RIPPLING_FIREFLY_TOKEN`
- `RIPPLING_NETSPARK_TOKEN`

## Tech stack

- **Framework:** Next.js (App Router, TypeScript)
- **Hosting:** Vercel
- **Scheduled sync:** Vercel Cron (daily at 04:00 America/Denver)
- **Storage:** Vercel Postgres (or KV for simplicity in v1 — start with a JSON file in /data and migrate later)
- **Auth:** Vercel password protection OR a simple middleware with a shared password from env var
- **Chart library:** OrgChart.js (or D3.js if needed for swim lanes — decide during build)

## Architecture

```
/sync          → API routes that fetch and normalize data
  /rippling    → fetches from all 3 Rippling instances
  /tellennium  → reads uploaded CSV
  /normalize   → merges, prefixes IDs, applies overrides, writes employees.json
/data
  employees.json   → unified snapshot (regenerated daily)
  overrides.json   → manual overrides (committed to repo, hand-edited)
/app
  /                → the org chart page
  /api/employees   → serves employees.json
  /api/cron/sync   → triggered by Vercel Cron
  /admin           → upload Tellennium CSV, view sync log, edit overrides
```

## Data model

Each employee record:
```typescript
{
  id: string;              // prefixed: "NS-1042", "FF-887", "YS-203", "TL-55"
  name: string;
  title: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  department?: string;
  location?: string;
  startDate?: string;
  entity: "YS" | "Firefly" | "NetSpark" | "Tellennium";
  managerId?: string;      // prefixed ID; can cross entities via overrides
  isActive: boolean;
}
```

## ID prefixing

Each Rippling instance numbers employees from 1, so we MUST prefix IDs to avoid
collisions:
- YS Innovation → `YS-{ripplingId}`
- Firefly → `FF-{ripplingId}`
- NetSpark → `NS-{ripplingId}`
- Tellennium → `TL-{employeeId}`

## Overrides

`/data/overrides.json` is the source of truth where it disagrees with Rippling.
Schema:
```json
{
  "managerOverrides": {
    "NS-1042": "YS-15"
  },
  "titleOverrides": {
    "FF-887": "VP of Engineering"
  },
  "additions": [
    { "id": "CONTRACTOR-1", "name": "...", "entity": "NetSpark", ... }
  ],
  "exclusions": ["NS-9999"]
}
```

Apply overrides as the last step of normalization.

## UI requirements

- **Main view:** interactive org chart tree. Click to expand/collapse. Pan & zoom.
- **Color coding:** each entity gets a distinct color band on the node.
- **Search:** text box that jumps to and highlights a person.
- **Filter:** show/hide entire entities.
- **Node settings panel (gear icon):** checkbox toggles for which fields appear
  on each node (photo, title, email, department, entity, phone, location, start
  date, manager). Persist in localStorage.
- **Person detail drawer:** clicking a node opens a side panel with the full
  profile.
- **Last synced timestamp** visible in the footer.

## Admin page (/admin, password-protected)

- Upload Tellennium CSV
- "Run sync now" button
- View last 10 sync runs with status + errors
- Edit overrides.json through a simple form (or just instruct user to edit the file in repo)

## Build order

1. Scaffold Next.js + TypeScript + Tailwind
2. Build the normalization pipeline with mock data first (3 fake Rippling
   responses + 1 fake Tellennium CSV) so I can verify the logic before plugging
   in real APIs
3. Build the org chart UI against the mock data
4. Add the configurable node settings panel
5. Wire up real Rippling API calls (one instance at a time)
6. Add Tellennium CSV upload flow
7. Add Vercel Cron for daily sync
8. Add password auth
9. Deploy to Vercel

## What I'll need from the user as we go

- Rippling API tokens (one per instance) when we're ready to wire up real data
- A sample Tellennium CSV so we know its actual column names
- Initial overrides list (cross-entity reporting relationships)
- Brand colors for each entity, if any
- The password they want for the site
