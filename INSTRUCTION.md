# OpenCode Implementation Specification: Laravel Rust Workflow Dashboard

## Objective

Build a professional developer dashboard for **Laravel Rust**, a durable workflow orchestration platform.

A dashboard design reference image has been added to the root directory of the project. Use that image as the primary visual reference.

The goal is to translate the design into a functional, production-quality application, not simply reproduce a static screenshot.

The dashboard should feel like a mature developer tool, taking inspiration from:
- Laravel Horizon
- Temporal
- Trigger.dev
- Linear
- Modern observability platforms

Prioritize usability, information density, clear execution states, and an excellent developer experience.

---

## 1. First: Inspect the Existing Project

Before implementing anything:

1. Inspect the complete project structure.
2. Identify the Laravel Rust architecture and how Laravel communicates with the Rust workflow engine.
3. Identify the existing frontend stack, routing, components, layouts, and styling conventions.
4. Inspect installed dependencies and available UI components.
5. Identify existing API endpoints, models, database tables, workflow execution records, and event mechanisms.
6. Determine which dashboard metrics can be retrieved from existing backend functionality.
7. Inspect the dashboard reference image in the project root.

Do not assume the project uses a particular frontend framework.

Do not replace existing architecture or working functionality.

Do not introduce unnecessary dependencies.

**Important:** If a backend capability does not exist yet, identify it and implement only the necessary integration points. Never fabricate live workflow information.

---

## 2. Design Direction

Reproduce the visual direction of the reference image.

### Visual characteristics

- Dark-first developer interface.
- Deep navy/black background.
- Slightly lighter cards and panels.
- Subtle borders and separators.
- Purple as the primary accent.
- Green for successful executions.
- Red for failures.
- Orange for warnings.
- Blue for running processes.
- Modern typography.
- Rounded cards with restrained shadows.
- Compact but readable information density.
- Smooth, subtle interactions.

Avoid excessive gradients, unnecessary animations, oversized cards, and generic AI-generated SaaS design patterns.

The application should look like a real developer product.

### Color direction

Use these approximate colors as a starting point:

| Purpose           | Color   |
| ----------------- | ------- |
| Main background   | #0B0D17 |
| Sidebar           | #101321 |
| Cards             | #151929 |
| Elevated surfaces | #1B2032 |
| Borders           | #282E42 |
| Primary purple    | #7655F5 |
| Success           | #32D296 |
| Error             | #F05262 |
| Warning           | #F59E32 |
| Info              | #3988F5 |
| Primary text      | #F5F6FA |
| Secondary text    | #929AB1 |

Use the existing design system if one is already established.

---

## 3. Application Layout

Create a reusable application layout.

### Sidebar navigation

Include:

- Dashboard
- Workflows
- Executions
- Schedules
- Workers
- Failed Jobs
- Logs
- Settings

Sidebar requirements:

- Laravel Rust logo and product name at the top.
- Active navigation item highlighted in purple.
- Appropriate icons.
- Collapsible sidebar if appropriate for the existing frontend stack.
- User profile and account menu at the bottom.
- Responsive mobile navigation.

### Top navigation

Include:

- Global search.
- System health indicator.
- Notifications.
- Theme control if supported.
- Contextual page title and description.

The sidebar and top navigation should be shared across all dashboard pages.

---

## 4. Dashboard Overview

Implement the main dashboard based on the reference image.

### A. Metric cards

Display:

1. Total Executions
2. Success Rate
3. Failed Executions
4. Running Workflows

Each card should include:

- Metric value.
- Descriptive label.
- Comparison with the previous period when available.
- Small trend visualization where meaningful.
- Appropriate status color and icon.

Add time filters:

- 1 hour
- 6 hours
- 24 hours
- 7 days
- 30 days

Metrics must come from actual backend data.

### B. Execution Overview

Create an execution chart displaying:

- Total executions.
- Successful executions.
- Failed executions.

Requirements:

- Time-based aggregation.
- Interactive tooltips.
- Responsive chart.
- Time-range filtering.
- Meaningful empty state.

Reuse an existing charting library if available.

### C. Top Workflows

Display the most active workflows.

Columns/information:

- Workflow name.
- Execution count.
- Success rate.
- Visual success-rate indicator.

Clicking a workflow should navigate to its details page.

### D. Recent Executions

Display recent workflow executions.

Columns:

- Execution ID.
- Workflow name.
- Status.
- Duration.
- Started at.
- Action to inspect execution.

Execution statuses:

- Pending
- Running
- Completed
- Failed
- Cancelled
- Retrying

Use consistent status badges.

### E. Failed Jobs

Display recent failed workflow executions.

Include:

- Execution identifier.
- Workflow name.
- Error summary.
- Failure time.
- Retry action where supported.
- Link to execution details.

### F. Workers

Display:

- Total workers.
- Online workers.
- Offline workers.
- Worker health.
- Queue assignments.
- Current workload if available.

### G. Schedules

Display:

- Schedule name.
- Workflow.
- Next execution.
- Recurrence.
- Active/paused status.

---

## 5. Workflow Management

Create a dedicated Workflows page.

Display registered workflows in a searchable and filterable table.

Suggested columns:

- Name
- Workflow identifier
- Version
- Total executions
- Success rate
- Last execution
- Status

Workflow details page:

- Workflow information.
- Registered version.
- Execution statistics.
- Recent executions.
- Configuration where available.

Do not invent a workflow registration mechanism if one does not exist. Integrate with the existing Rust engine and Laravel application.

---

## 6. Execution Management

This is one of the most important features of the product.

Create an Executions page with:

- Search by execution ID.
- Search by workflow.
- Filter by status.
- Filter by date.
- Sortable columns.
- Pagination.

Each execution should have a dedicated details page.

### Execution Inspector

Use the reference image as inspiration for the execution inspector.

Include tabs:

1. Overview
2. Steps
3. Logs
4. Timeline
5. Input / Output

The inspector should provide:

**Overview**
- Execution ID.
- Workflow name.
- Current status.
- Start time.
- Completion time.
- Duration.
- Worker.
- Retry count.

**Steps**

Display individual workflow steps with:

- Step name.
- Execution status.
- Start and completion times.
- Duration.
- Retry information.
- Error details.

Use a vertical execution timeline with clear visual status indicators.

**Logs**

Display structured execution logs.

Include:
- Timestamp.
- Log level.
- Message.
- Step identifier.
- Search and filtering.

**Timeline**

Show the chronological execution history, including:
- Workflow started.
- Step started.
- Step completed.
- Retry initiated.
- Failure.
- Workflow completed.

**Input / Output**

Display formatted JSON payloads with syntax highlighting and copy functionality.

### Execution actions

Where supported by the backend:

- Retry execution.
- Cancel execution.
- Replay execution.
- Inspect execution history.

Actions must have confirmation dialogs when destructive or potentially expensive.

Never implement fake actions or simulate backend success.

---

## 7. Schedules

Create a Schedules page.

Include:

- Schedule name.
- Associated workflow.
- Cron expression.
- Timezone.
- Next run.
- Last run.
- Active/paused state.

Allow users to manage schedules only if the existing backend supports these operations.

---

## 8. Workers

Create a Workers page.

Include:

- Worker identifier.
- Status.
- Queue.
- Last heartbeat.
- Active executions.
- Concurrency.
- Worker details.

Provide visual indicators for healthy, unavailable, and unhealthy workers.

---

## 9. Failed Jobs

Create a dedicated Failed Jobs page.

Include:

- Execution identifier.
- Workflow.
- Failure reason.
- Failed step.
- Timestamp.
- Retry count.

Allow developers to inspect the error, view logs, and retry when supported.

Make error messages easy to read and copy.

---

## 10. Logs

Create a centralized Logs page.

Features:

- Search.
- Log-level filtering.
- Workflow filtering.
- Execution ID filtering.
- Date range.
- Structured log display.
- Expandable log details.

Use monospace typography for technical information.

---

## 11. Global Search

Implement a global search interface.

Search across:

- Workflows.
- Executions.
- Execution IDs.
- Workers.
- Logs.

Use keyboard shortcuts if supported by the frontend architecture.

---

## 12. Backend Integration

This dashboard must represent the real Laravel Rust application.

Before creating API endpoints, inspect existing routes and backend capabilities.

Requirements:

- Reuse existing models and services.
- Use proper backend queries and aggregation.
- Avoid N+1 queries.
- Implement pagination.
- Validate filters.
- Use authorization policies.
- Handle missing and unavailable data gracefully.
- Respect the existing Laravel/Rust communication architecture.

For frequently changing execution information, investigate whether the project already supports event streaming, SSE, or WebSockets.

Prefer existing real-time infrastructure.

Do not introduce polling everywhere when a more appropriate existing mechanism is available.

If real-time functionality is not yet available, use a sensible refresh strategy.

### Performance

- Avoid loading all executions at once.
- Aggregate metrics in the backend.
- Cache expensive dashboard statistics where appropriate.
- Avoid unnecessary database queries.
- Ensure large execution histories remain performant.

---

## 13. UI/UX Requirements

Implement:

- Loading skeletons.
- Empty states.
- Error states.
- Toast notifications.
- Confirmation dialogs.
- Responsive layouts.
- Accessible buttons and navigation.
- Clear hover and focus states.
- Consistent spacing.
- Consistent typography.
- Reusable components.

The interface should remain usable with thousands of executions.

Use realistic sample data only in development/demo environments. Never mix sample data with production metrics.

---

## 14. Component Architecture

Build reusable components based on the project's existing conventions.

Potential components:

- AppSidebar
- AppHeader
- MetricCard
- StatusBadge
- ExecutionTable
- WorkflowTable
- ExecutionChart
- ExecutionTimeline
- ExecutionStep
- LogViewer
- JsonViewer
- WorkerStatusCard
- ScheduleCard
- SearchDialog
- DateRangeFilter
- EmptyState
- LoadingSkeleton
- ConfirmationDialog

Do not create unnecessary abstractions.

Keep components focused and maintainable.

---

## 15. Testing

Add tests following the project's existing testing conventions.

Cover:

- Dashboard statistics.
- Execution filtering.
- Workflow listing.
- Execution details.
- Execution status rendering.
- Failed execution handling.
- Authorization.
- Retry and cancellation actions where implemented.

Run relevant tests, static analysis, and frontend build commands.

Fix any regressions introduced by the implementation.

---

## 16. Implementation Strategy

Work incrementally.

### Phase 1 — Foundation
- Inspect existing application.
- Identify frontend stack.
- Establish dashboard layout.
- Implement sidebar and header.
- Establish reusable visual components.

### Phase 2 — Dashboard
- Metric cards.
- Execution chart.
- Top workflows.
- Recent executions.
- Failed jobs.
- Workers.
- Schedules.

### Phase 3 — Workflow Management
- Workflow listing.
- Workflow details.
- Filtering and pagination.

### Phase 4 — Execution Inspector
- Execution listing.
- Execution details.
- Step timeline.
- Logs.
- Input/output inspection.
- Execution actions.

### Phase 5 — Remaining Pages
- Schedules.
- Workers.
- Failed Jobs.
- Centralized Logs.
- Global search.

### Phase 6 — Polish
- Responsive behavior.
- Loading states.
- Empty states.
- Error handling.
- Performance.
- Testing.

---

## 17. Important Development Rules

1. Inspect before implementing.
2. Follow the existing project architecture.
3. Preserve existing working functionality.
4. Use the root dashboard reference image throughout implementation.
5. Do not build a static mockup.
6. Do not fabricate metrics or execution statuses.
7. Do not introduce unnecessary dependencies.
8. Keep the code clean and maintainable.
9. Use strict typing where supported.
10. Ensure the dashboard is suitable for future commercial distribution.

### Final Goal

Deliver a production-quality dashboard that makes Laravel Rust feel like a serious durable workflow orchestration product.

A developer should be able to open the dashboard and immediately understand:

- What workflows are running?
- What has completed?
- What has failed?
- Why did it fail?
- Which step failed?
- Can I retry or replay it?
- Which workers are processing executions?
- What will execute next?

The execution inspector should be the strongest part of the experience.

**Start by inspecting the repository and reporting the existing architecture and implementation plan. Then implement the dashboard incrementally without breaking existing functionality.**