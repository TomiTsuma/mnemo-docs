---
title: "Objects and the catalog"
sidebar_position: 2
description: "Objects and the catalog in Mnemosyne."
doc_type: reference
---

## Objects and the catalog {#catalog}

Besides tables, SQL defines named objects: views, connectors, pipelines, streams, metrics, KPIs, alerts, models,
users and more. They are stored in the catalog directory and rebuilt at startup, partly by replaying a journal of
definitions. Objects that depend on the current database, such as metrics and pipelines, remember it.
