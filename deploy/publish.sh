#!/usr/bin/env bash
# Build the site and publish identical files to both origins of the `mnemo-docs` Cloudflare tunnel:
#   primary  tomi@100.125.47.49   (Windows node, WSL): /opt/mnemo-docs, nginx + cloudflared containers
#   fallback azureuser@100.79.189.104: host nginx, /var/www/coreoutline/mnemo, cloudflared-mnemo-docs.service
# Both connectors serve the same hostname, so a visitor can reach either; the files must match (see README).
set -euo pipefail
cd "$(dirname "$0")/.."
PRIMARY=${PRIMARY:-tomi@100.125.47.49}
FALLBACK=${FALLBACK:-azureuser@100.79.189.104}

npm run build
test -f dist/index.html

# `site` is swapped as a directory, so the nginx container (a bind mount of the old directory) is restarted to see it.
echo "==> primary"
tar -cf - dist deploy/nginx.conf | ssh -o BatchMode=yes "$PRIMARY" 'wsl -d Ubuntu-24.04 -- bash -c "cd /opt/mnemo-docs && rm -rf site.new && mkdir site.new && tar -x -C site.new && rm -rf site.old && mv site site.old && mv site.new site && docker compose restart mnemo-docs"'

echo "==> fallback"
B=/var/www/coreoutline
tar -C dist -cf - . | ssh -o BatchMode=yes "$FALLBACK" "set -e; sudo rm -rf $B/.new-mnemo; sudo mkdir -p $B/.new-mnemo;
  sudo tar -x --no-same-owner -C $B/.new-mnemo; test -f $B/.new-mnemo/index.html;
  sudo rm -rf $B/.old-mnemo; [ -d $B/mnemo ] && sudo mv $B/mnemo $B/.old-mnemo; sudo mv $B/.new-mnemo $B/mnemo; sudo rm -rf $B/.old-mnemo"

echo "Done. Compare: curl -s https://mnemo.coreoutline.com/ | grep -o 'assets/index-[^\"]*'"
