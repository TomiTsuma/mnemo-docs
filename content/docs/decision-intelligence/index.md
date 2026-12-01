---
title: "Decision intelligence"
sidebar_label: "Decision intelligence"
sidebar_position: 6
description: "Metrics, KPIs, alerts, forecasts, notes, decisions, simulation and optimization as database objects."
doc_type: overview
---

```mermaid
flowchart LR
  T[Table] --> M[Metric] --> K[KPI] --> A[Alert]
  M --> F[FORECAST]
  M --> S[SIMULATE / OPTIMIZE]
  M --> I[Insight] --> D[Decision]
```

| Page | Contents |
|---|---|
| [Metrics, KPIs and alerts](./metrics-kpis-alerts.md) | Define measures, targets and notifications. |
| [Forecasting and asking questions](./forecasting.md) | `FORECAST` and `ASK`. |
| [Decisions, notes, simulation and optimization](./decisions.md) | Insights, recommendations, decisions with approval, what-if analysis. |
