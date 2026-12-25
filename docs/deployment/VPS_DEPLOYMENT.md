# CookSmart — VPS Deployment Guide (Ubuntu + Nginx + HTTPS)

> **Taxonomy:** `docs/deployment/VPS_DEPLOYMENT.md`  
> This guide covers deploying the **CookSmart Web App (`/`)** and **Admin CMS Portal (`/admin`)** onto a Linux VPS (Ubuntu 24.04 LTS) behind **Nginx** with free **Let's Encrypt SSL**.

---

## 1. What Runs on the VPS
- **CookSmart Universal Web Bundle (`cooksmart-app/dist/`):** Exported from Expo Router (`npx expo export --platform web`), serving both the **User Web App (`/`)** and the **Admin CMS Portal (`/admin`)**.
- **Optional Phase 2 Backend API:** Node.js / FastAPI / ASP.NET Core service managed by `systemd` or `pm2` on `127.0.0.1:8000` and reverse-proxied under `/api/` by Nginx.

---

## 2. Initial VPS Setup (Ubuntu 24.04 LTS)

```bash
# 1. Update packages & install essentials
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx certbot python3-certbot-nginx ufw curl

# 2. Configure firewall (allow SSH, HTTP, HTTPS only)
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# 3. Install Node.js 24 LTS (via NodeSource or nvm)
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
node -v && npm -v
```

---

## 3. Clone Repo & Configure Environment Secrets

```bash
sudo mkdir -p /var/www/cooksmart
sudo chown -R $USER:$USER /var/www/cooksmart
git clone https://github.com/VijayPaliwalSolutionArchitect/cook-smart.git /var/www/cooksmart
cd /var/www/cooksmart/cooksmart-app

# Create .env from template (NEVER commit .env to git)
cp .env.example .env
chmod 600 .env
nano .env
```

Fill in your production values in `.env`:
```env
EXPO_PUBLIC_GEMINI_API_KEY=your_rotated_gemini_key
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
EXPO_PUBLIC_API_BASE_URL=
```

---

## 4. Build the Expo Web & Admin Bundle

```bash
cd /var/www/cooksmart/cooksmart-app
npm ci
npx expo export --platform web
```

This generates the production web bundle in `/var/www/cooksmart/cooksmart-app/dist`.

---

## 5. Configure Nginx Reverse Proxy & SPA Routing

Create `/etc/nginx/sites-available/cooksmart`:

```nginx
server {
    listen 80;
    server_name cooksmart.yourdomain.com;

    root /var/www/cooksmart/cooksmart-app/dist;
    index index.html;

    # Security headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Cache static assets aggressively
    location /_expo/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Expo Router client-side routing (supports /, /login, /admin, /cook-mode)
    location / {
        try_files $uri $uri.html $uri/ /index.html;
    }

    # Optional Phase 2 backend proxy
    # location /api/ {
    #     proxy_pass http://127.0.0.1:8000/;
    #     proxy_set_header Host $host;
    #     proxy_set_header X-Real-IP $remote_addr;
    #     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    #     proxy_set_header X-Forwarded-Proto $scheme;
    # }
}
```

Enable the site, test Nginx, and issue a free HTTPS certificate:

```bash
sudo ln -s /etc/nginx/sites-available/cooksmart /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d cooksmart.yourdomain.com
```

---

## 6. Routine Updates & Rollback

```bash
cd /var/www/cooksmart
git pull origin main
cd cooksmart-app
npm ci
cp -r dist dist.bak 2>/dev/null || true
npx expo export --platform web
sudo systemctl reload nginx
```

**Instant Rollback (if a deploy has an issue):**
```bash
cd /var/www/cooksmart/cooksmart-app
rm -rf dist && mv dist.bak dist
sudo systemctl reload nginx
```
