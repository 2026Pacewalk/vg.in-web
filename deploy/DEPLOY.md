# Deploying VideoGiri to videogiri.in

> **This host is shared.** It already serves 27 sites and runs another node
> app on port 3000, so VideoGiri uses **3007**. Free memory is around 1 GB with
> swap already half used — do not run `npm run build` on the box while other
> sites are taking traffic. Build elsewhere and copy `.next` across, or build
> at a quiet hour after adding swap.

Two things must be true before the site can take a real customer. Neither is
a code change, and both are yours to do — I cannot enter server or account
credentials on your behalf.

---

## Before anything: Supabase is not optional in production

The app falls back to a **local JSON database** whenever `NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing. That fallback is a development
harness — a single file, no concurrency safety, no backups — and it is
gitignored, so it will not even exist on the server.

Deploying without Supabase would put paying couples' invitations and their
guests' RSVPs into a file that no one is backing up. Set the project up first:

1. Create a project at supabase.com (Mumbai region is nearest).
2. SQL Editor → paste and run `app/supabase/schema.sql`, then `app/supabase/seed.sql`.
3. Settings → API: copy the URL, the `anon` key, and the `service_role` key.

The service-role key bypasses row-level security. It belongs only in the
server's `.env.production`, never in the repo and never anywhere the browser
can reach it.

---

## 1. Server preparation

```bash
# as root, once
apt update && apt install -y nginx git curl
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt install -y nodejs
npm install -g pm2

mkdir -p /var/www/videogiri /var/log/videogiri
```

## 2. Fetch the code

```bash
cd /var/www/videogiri
git clone https://github.com/2026Pacewalk/vg.in-web.git .
cd app
npm ci
```

## 3. Environment

```bash
nano /var/www/videogiri/app/.env.production
```

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

NEXT_PUBLIC_SITE_URL=https://videogiri.in

RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...

RESEND_API_KEY=re_...
MAIL_FROM=VideoGiri <invites@videogiri.in>
```

```bash
chmod 600 .env.production      # readable only by the user that runs the app
```

`NEXT_PUBLIC_SITE_URL` must be the real https origin. Share links, WhatsApp
preview cards and calendar files are all built from it, so a wrong value here
sends every guest to the wrong place.

## 4. Build and start

```bash
cd /var/www/videogiri/app
npm run build
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup        # run the line it prints back
```

## 5. nginx and TLS

```bash
cp /var/www/videogiri/deploy/nginx-videogiri.conf /etc/nginx/sites-available/videogiri.in
ln -s /etc/nginx/sites-available/videogiri.in /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

certbot --nginx -d videogiri.in -d www.videogiri.in
```

DNS first: an `A` record for `videogiri.in` and `www` pointing at the server's
IP. certbot cannot issue a certificate until the domain resolves to this box.

## 6. Razorpay webhook

Dashboard → Settings → Webhooks → `https://videogiri.in/api/webhooks/razorpay`,
subscribe to `payment.captured`, and paste the signing secret into
`RAZORPAY_WEBHOOK_SECRET`. Without it that endpoint refuses every request,
because it has no way to tell Razorpay apart from anyone else.

## 7. Storage buckets

`schema.sql` creates `invite-photos` and `invite-audio`. Confirm both exist
under Storage in Supabase — photo and music uploads write there in production
rather than to the local `public/uploads` folder.

---

## Redeploying

```bash
cd /var/www/videogiri && git pull
cd app && npm ci && npm run build && pm2 reload videogiri
```

`pm2 reload` swaps the process without dropping in-flight requests.

---

## About the SSH failure

The terminal showed:

```
root@163.227.92.219: Permission denied (publickey,password).
```

after three password attempts, so the server rejected the credential rather
than the command being wrong. Usual causes, in the order worth checking:

1. **Wrong password** — the likeliest, given three identical refusals.
2. **Root login disabled.** Many hosts ship `PermitRootLogin prohibit-password`,
   which accepts a key but never a password. Try the non-root user your host
   gave you, then `sudo`.
3. **Wrong port.** The command used `-p 22587`; confirm that against your host's
   panel.

A key is better than a password here, and it also lets deploys run unattended:

```bash
ssh-keygen -t ed25519 -C "videogiri-deploy"
ssh-copy-id -p 22587 root@163.227.92.219      # asks for the password once
```

I cannot run these for you — entering your server credentials is not something
I will do, and you should not paste that password into this chat either.
