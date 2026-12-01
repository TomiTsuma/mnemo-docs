---
title: "Command-line client"
sidebar_position: 2
description: "mnemosyne_client, an interactive shell shipped in the image."
doc_type: reference
---

```syntax
mnemosyne_client [<host> [<port>]]
```

The defaults are `127.0.0.1` and `1143`. Type a statement to run it, `\help` for help and `\quit` to leave.

```bash
docker exec -it <container> mnemosyne_client
```

## Limitations {#limitations}

The client sends **no credentials**, so it works only against a server started with `--insecure`. Against a secure
server use the [HTTP API](./http-api/index.md).
