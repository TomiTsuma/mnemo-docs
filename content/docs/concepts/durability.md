---
title: "Durability"
sidebar_position: 4
description: "Durability in Mnemosyne."
doc_type: reference
---

## Durability {#durability}

All engines except [`Memory`](/docs/sql-reference/table-engines/memory) write to disk. Back up the data, catalog
and models directories **together**: a catalog older than the data describes tables that are not there.
