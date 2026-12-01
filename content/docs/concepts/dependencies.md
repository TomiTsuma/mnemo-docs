---
title: "Dependencies"
sidebar_position: 5
description: "Dependencies in Mnemosyne."
doc_type: reference
---

## Dependencies {#dependencies}

An object that others read cannot be dropped silently. For example `DROP TABLE` is refused while a metric reads
the table, with HTTP `409`.
