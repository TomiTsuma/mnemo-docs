---
title: "Connect from Python"
sidebar_label: "Connect from Python"
sidebar_position: 2
description: "A minimal client using only the standard library."
doc_type: howto
---

```python
import base64, json, os, urllib.request

URL = "http://localhost:1143"
basic = base64.b64encode(f"admin:{os.environ['MNEMO_ADMIN_PASSWORD']}".encode()).decode()

def query(sql: str) -> list[dict]:
    request = urllib.request.Request(f"{URL}/query", data=sql.encode(), headers={"Authorization": f"Basic {basic}"})
    with urllib.request.urlopen(request, timeout=60) as response:  # raises HTTPError on a failed statement
        body = json.load(response)
    return [dict(zip(body["columns"], row)) for row in body["data"]]

print(query("SELECT 1 AS one"))
```

The error text of a failed statement is in the response body: read it from the `HTTPError`. For many statements,
[log in once](/docs/interfaces/http-api/authentication#authentication) and send the token, which avoids checking the password on
every request.
