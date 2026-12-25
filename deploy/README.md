# Deploying mnemo.coreoutline.com

```
visitor -> Cloudflare --+--> connector on the Windows node (primary)  --> nginx container
                        +--> connector on azure-wg-hub (fallback)      --> host nginx
```

Both connectors belong to one remotely managed tunnel, `mnemo-docs` (`a358f005-39fc-4877-a65e-9b4403f03b4b`), with the
single ingress rule `mnemo.coreoutline.com -> http://mnemo-docs:8080`. The DNS record `mnemo.coreoutline.com` is a
proxied CNAME to that tunnel. It used to point at `coreoutline-web` (served from `minos`); that origin is no longer used.

A free tunnel is active-active, not primary/secondary: Cloudflare sends each request to a connector near the edge that
received it, so **both origins serve live traffic and must hold identical files**. Always release with `deploy/publish.sh`.
I tested failover by stopping the node's connector: the site kept answering 200 from Azure.

| | Primary | Fallback |
|---|---|---|
| Host | `tomi@100.125.47.49` (SSH lands in PowerShell; commands run through `wsl -d Ubuntu-24.04`) | `azureuser@100.79.189.104` (uses sudo; 887 MB RAM) |
| Files | `/opt/mnemo-docs/site/{dist,deploy/nginx.conf}` | `/var/www/coreoutline/mnemo` |
| Web server | `nginxinc/nginx-unprivileged` container `mnemo-docs`, port 8080 | host nginx, `/etc/nginx/conf.d/mnemo.conf`, `127.0.0.1:8080` |
| Connector | `cloudflare/cloudflared` container `tunnel` (`/opt/mnemo-docs/docker-compose.yml`) | `cloudflared-mnemo-docs.service` |
| Token | `/opt/mnemo-docs/tunnel.env` (mode 600) | `/etc/cloudflared/mnemo-docs.env` (mode 600) |
| Name `mnemo-docs` | the compose service name | `/etc/hosts` maps it to `127.0.0.1` |

`docker-compose.yml` on the node is in `deploy/node-compose.yml` (without the token).

## Rotate the connector token
Dashboard: Zero Trust, Networks, Tunnels, `mnemo-docs`, then refresh the token; or `POST /accounts/{id}/cfd_tunnel/{tunnel}/token`
after deleting the connectors. Write the new value to both env files and restart both connectors.
