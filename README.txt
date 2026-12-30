BlazeNodes - one-command installer
==================================
On your VPS (Ubuntu/Debian), as root:

  bash install.sh

Optional extras:
  CF_TOKEN=<tunnel token> bash install.sh     # also sets up a Cloudflare Tunnel
  PORT=3001 bash install.sh                   # change the port

Re-run the same command later to update. Accounts, nodes and servers are kept.

After install: open the site -> Get started. The first account becomes admin.
Admin -> Nodes: add panel URL + Application API key + Client API key (root admin).
Admin -> Settings: add your Discord invite link.

Console tip: in Wings config.yml set  allowed_origins: ["*"]  (or your domain), then restart Wings.
