# Production: eclvps

The site runs on eclvps (187.127.182.231) as a Docker container behind the
host's nginx, at https://ben-ecd.net.

- **CI/CD** — `.github/workflows/deploy.yml`. Every push to `main` builds the
  image, pushes it to `ghcr.io/expressivebd/bangladesh-ecd-network`, and the
  server pulls it and restarts. Pull requests get a build check only.
- **Server** — `/srv/ecd-network`, owned by `deploy`: `docker-compose.yml`
  (copied on each deploy), `.env` (image tag, written on each deploy) and
  `app.env` (runtime secrets, see `app.env.example`; edit by hand, then
  `docker compose up -d`). The container listens on `127.0.0.1:3003`.
- **nginx** — `nginx/ben-ecd.net`, installed to
  `/etc/nginx/sites-available/` and linked into `sites-enabled`.

## DNS and TLS (Cloudflare)

1. Point `ben-ecd.net` and `www` (replacing the old Vercel `A`/`CNAME`
   records) at an `A` record `187.127.182.231`, **DNS only** (grey cloud) for now.
2. Once they resolve, on the server:
   ```sh
   certbot certonly --webroot -w /var/www/html \
     --deploy-hook "systemctl reload nginx" \
     -d ben-ecd.net -d www.ben-ecd.net
   cp nginx/ben-ecd.net /etc/nginx/sites-available/
   nginx -t && systemctl reload nginx
   ```
3. Optionally switch the records to **Proxied** (orange cloud) with SSL/TLS
   mode **Full (strict)**. Renewals keep working through the proxy because
   both ports serve `/.well-known/acme-challenge/` from the webroot.

## Contentful webhook

Point the Contentful webhook at
`https://ben-ecd.net/api/revalidate` (same
`REVALIDATION_SECRET` as in `app.env`).
