# ERP Suite Dashboard

A React + TypeScript front end for a modular ERP: sign-in, a company dashboard and 13 modules rolled out over five phases.

| Phase | Modules |
| --- | --- |
| 1 · Foundation & Core | Dashboard, Finance, Human Resources, Inventory |
| 2 · Operations | Sales, Procurement, Production |
| 3 · Integration | CRM, Supply Chain, Projects, Approvals, Integrations |
| 4 · Insights | Analytics & BI |
| 5 · Rollout | Administration |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and production build into dist/
```

Open `/sign-in` for the sign-in screen; every other route renders inside the shared app shell.

## Structure

```
src/
  App.tsx               routes
  components/
    AppLayout.tsx       sidebar, top bar and page outlet
    Icon.tsx            stroke icon set
    ui.tsx              shared building blocks: PageHeader, Tabs, StatGrid, Card,
                        Badge, Avatar, Table, List, BarList, BarChart, Steps, useChips
  data/navigation.ts    module list, phases and routes (drives sidebar, breadcrumbs, tiles)
  pages/                one file per screen
  styles/global.css     design tokens (colors, radii, font) and component styles
```

The data on each page is sample data kept next to the page that shows it, ready to be swapped for API calls.

## Design tokens

Ink `#1B1830` · muted `#625E78` · border `#E7E4F0` · background `#F6F5FB` · brand `#3A306F` · brand dark `#211A45` · accent `#8F7FD6` · warning `#C8641E`. Type is Inter. Status badges use five tones: green, amber, red, purple and neutral.
