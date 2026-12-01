---
title: "Databases and sessions"
sidebar_position: 1
description: "Databases and sessions in Mnemosyne."
doc_type: reference
---

## Databases and sessions {#databases}

Tables live in databases. A new server has none; users who have not run `USE` start in `default`, which exists only
once you create it. An unqualified table name is looked up in the current database only. `USE` applies per
credential.
