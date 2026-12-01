---
title: "Execution"
sidebar_position: 3
description: "Execution in Mnemosyne."
doc_type: reference
---

## Execution {#execution}

The server executes one statement at a time under a single lock. A waiting request gets HTTP `503` after
`MNEMO_LOCK_WAIT_SECONDS`. Model training and prediction release the lock while the Python runtime works.
