---
description: "Container build and Cloudflare tunnel setup that serve the documentation at mnemo.coreoutline.com."
sidebar_label: "Deployment"
sidebar_position: 3
slug: /changelog/deployment
title: "Deployment"
doc_type: changelog
---

# Deployment {#deployment}

## What changed {#what-changed}

- `deploy/Dockerfile` builds the site with Node 22 and serves `dist/` with an unprivileged nginx.
- `deploy/nginx.conf` caches hashed assets, returns 404 for a missing file and serves the app shell for page routes.
- `deploy/compose.yml` runs the `mnemo` service on the `coreoutline-web_default` network with no host port.

## Deploying {#deploying}

On the server, in the repository checkout (`~/coreoutline-mnemo`):

```bash
git pull
docker compose -f deploy/compose.yml up -d --build
```

The hostname is routed by the `coreoutline-web` tunnel, which is managed in the Cloudflare dashboard: public
hostname `mnemo.coreoutline.com`, service `http://mnemo:8080`.
