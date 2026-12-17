# BCA Connect — School Operations & Family Engagement Platform

Client demonstration prototype for **Benevolence Christian Academy (BCA)**, built by **Optivra**.

> **DEMO ENVIRONMENT:** Fictional data only. No real student or family information. All communications, document uploads, and role permissions are simulated locally in browser storage (`localStorage`).

## Modules

- **Demo Welcome & Role Selection**: Entry screen with no-password role preview (`Administrator`, `Admissions Staff`, `Communication Staff`).
- **Overview Dashboard**: Leadership KPIs, enrollment trends, enquiry vs. application funnel, status distribution, 3-building capacity summary, pending tasks, and recent activity with date & building filters.
- **Admissions Workspace**: Searchable, sortable, paginated applications table, New Application modal with React Hook Form + Zod validation, detail drawer, 5-point document verification checklist (with local demo file selection), internal staff notes, and timeline history.
- **Students & Families Directory**: Linked student and parent/guardian directories with tabbed profile drawers.
- **Communications Center**: Announcement composer (`Save Draft`, `Preview`, `Publish`, `Edit`, `Delete`) and simulated family outreach logs (`Email`, `SMS`, `Portal Notice`).
- **Staff & Coordination**: Staff directory, coordination task manager, and live demo role permission switcher.
- **Reports**: Filterable enrollment, status, building, grade, monthly trend, and pending document compliance reports with CSV export and print-friendly PDF view.
- **Settings**: Local persistence for academy profile, buildings, academic year (`2027–2028`), grade capacities, preferences, and `Reset Demo Data`.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
