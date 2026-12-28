# Diva AC - Car Air Conditioning Services

A modern web application for Diva AC, providing premium car AC services and high-quality spare parts. Built with Laravel, React, Inertia.js, and styled with Tailwind CSS and Framer Motion.

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Ensure you have the following installed on your local machine:
- [PHP](https://www.php.net/) (8.4.1 or higher)
- [Composer](https://getcomposer.org/) (PHP package manager)
- [Node.js & npm](https://nodejs.org/) (22.12 or higher; JavaScript runtime and package manager)
- PostgreSQL, MySQL or SQLite

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/diva-ac.git
cd diva-ac
```

**2. Install PHP dependencies**
```bash
composer install
```

**3. Install Node.js dependencies**
```bash
npm install
```

**4. Setup Environment File**
Copy the example environment file and create your own `.env` file:
```bash
cp .env.example .env
```
*(Note: If you are using Windows Command Prompt, use `copy .env.example .env` instead)*

**5. Generate Application Key**
```bash
php artisan key:generate
```

**6. Setup the Database**
Configure your database credentials in the newly created `.env` file (e.g., `DB_CONNECTION`, `DB_DATABASE`, etc.), then run the migrations:
```bash
php artisan migrate
```

---

## 💻 Running the Application

To run the application locally, you need to start **both** the backend (Laravel) and the frontend (Vite/React) development servers simultaneously.

**1. Start the Frontend Development Server**
In your first terminal window, run:
```bash
npm run dev
```

**2. Start the Backend Development Server**
Open a **second** terminal window and run:
```bash
php artisan serve
```

Your application should now be accessible at [http://localhost:8000](http://localhost:8000).

## 🚢 Deployment

### 1. Server

- PHP 8.4.1+ with the `zip` and `curl` extensions and the PDO driver of your database, plus Composer.
- Node.js 22.12+ to build the frontend.
- The dump tool of your database, for the backups: `pg_dump` (PostgreSQL; the same major version as the server or newer), `mysqldump` (MySQL) or `sqlite3`. If `pg_dump` is not on the PATH, set `DB_DUMP_BINARY_PATH`. On Windows, leaving it out means Laragon's folder; set it to your own, or to nothing (`DB_DUMP_BINARY_PATH=`) to use the PATH.
- A CA certificate bundle that PHP can find (`curl.cainfo` in `php.ini`), otherwise Google Drive and Turnstile calls fail. Most Linux systems have one already; Windows usually does not.
- `upload_max_filesize` of at least `5M` and a larger `post_max_size` in `php.ini`, because the landing page services accept images of up to 5 MB. PHP's default is 2 MB.
- The web root must be the `public/` folder, never the project folder: that would expose `.env`.
- The web server user needs write access to `storage/` and `bootstrap/cache/`.

### 2. Production `.env`

Start from `.env.example`, which explains each setting, and change at least these:

| Setting | Value |
| --- | --- |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | Created in step 3 on a new install. Never change it later: two-factor secrets are encrypted with it. |
| `APP_URL` | The exact `https://` address. If the host is wrong, every request returns a 400 error. |
| `TRUSTED_PROXIES` | Only if visitors reach the app through a proxy: see [below](#behind-a-proxy-or-cloudflare). |
| `SESSION_SECURE_COOKIE` | `true` |
| `DB_*` | Your database |
| `MAIL_*` | A real mail server. The default `log` sends nothing, so new customers could not verify their email and get into their account, and password resets and backup alerts would never arrive. |
| `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Your own keys. Set the site key **before** building the frontend. |
| `GOOGLE_DRIVE_*` | Drive credentials. Read the note about `GOOGLE_DRIVE_FOLDER_ID` before touching it. |
| `BACKUP_TIME` | `02:00` on a server that is always on |
| `BACKUP_ARCHIVE_PASSWORD` | A long random password |
| `BACKUP_NOTIFICATION_EMAIL` | Who receives backup alerts |
| `LOG_STACK`, `LOG_LEVEL` | `daily` and `warning` |

#### Behind a proxy or Cloudflare

If a proxy handles HTTPS and passes requests on over plain HTTP, the app does not know that the visitor uses HTTPS. Email verification links then fail with a 403 error. Every visitor also seems to have the proxy's IP address, so login limits hit everyone at once. Set `TRUSTED_PROXIES` to the address the requests come **from**, as this server sees it:

| Setup | `TRUSTED_PROXIES` |
| --- | --- |
| No proxy | Empty |
| nginx, Caddy or a Cloudflare Tunnel (`cloudflared`) on the same server that passes requests on over HTTP | `127.0.0.1` |
| Load balancer or proxy on another server | Its IP address or range, such as `10.0.0.0/8` |
| Cloudflare (orange cloud) directly in front of this server | All ranges on [cloudflare.com/ips](https://www.cloudflare.com/ips/), separated by commas. Check them now and then, because they can change. |

- `*` trusts whoever connects. Use it only if the firewall lets nobody but the proxy reach this server; otherwise anyone can fake their IP address.
- The proxy must send `X-Forwarded-For` and `X-Forwarded-Proto` (Cloudflare does), and pass on the original `Host`. The app ignores `X-Forwarded-Host` and `X-Forwarded-Prefix` on purpose, because they could be used to put another site's address in links.
- With several proxies in a row, list all of them.

### 3. Install or update

Keep this order. The frontend build runs `php artisan`, so it needs the Composer packages, and it reads the routes, so an old route cache must be cleared first.

```bash
composer install --no-dev
php artisan key:generate   # new install ONLY
php artisan config:clear
php artisan route:clear
npm ci
npm run build
php artisan migrate --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
```

- `npm run build` reads the table structure of the database in `.env`. It changes nothing there, and it also works if the database is empty or cannot be reached.
- `npm ci` must include the dev packages, because the build uses them. Do not set `NODE_ENV=production` for it.
- Back up the database before migrating an existing install.
- After any change to `.env`, run `php artisan config:cache` again. After changing a `VITE_` setting, also run `npm run build`.

### 4. Accounts

- **New install:** `php artisan admin:create` asks for the details of the first admin.
- **Existing install:** `php artisan accounts:reset-default-passwords` lists accounts that still have a default password and changes nothing. Run it again with `--apply` to reset the customers on the list. Staff accounts are only listed; change those yourself.
- **Existing install, once:** `php artisan orders:fix-unpaid` lists part orders that were verified before the app recorded their payment, so they are missing from the income page. It changes nothing. Check the list, then run it again with `--apply` to mark them as fully paid, or give only the right ids: `php artisan orders:fix-unpaid 12 15 --apply`. It also lists completed services with 0 paid. Those are never changed; check them against the receipts.

Customers must verify their email before they can open their account. This includes customers who signed up before this rule: they see a page with a button that sends the link. Setting a new password through "forgot password" also counts as verifying. Staff accounts (`admin`, `mekanik`) are exempt.

### 5. Scheduler and queue

Add this cron job for the web server user. Without it there are no backups and no backup alerts:

```
* * * * * cd /path/to/diva-ac && php artisan schedule:run >> /dev/null 2>&1
```

On Windows, use Task Scheduler to run `php artisan schedule:run` every minute in the project folder.

A queue worker is not needed: nothing in the app is queued.

### 6. Health check

Point the uptime monitor at `https://your-domain/up`. Use the domain, not the IP address: requests by IP get a 400 error.

## 💾 Backups

Every day at `BACKUP_TIME` (`APP_TIMEZONE`, 12:00 if empty) the scheduler makes a backup. It removes old ones half an hour later and checks the result an hour later. If the computer is off at that time, that day has no backup. Backups are kept for about 28 days in the `diva-ac-backups` folder on Google Drive, inside the `GOOGLE_DRIVE_FOLDER_ID` folder. Removed backups go to Drive's trash, where they still use storage until Google empties it after 30 days. Failed, missing or unencrypted backups are emailed to `BACKUP_NOTIFICATION_EMAIL` and written to the log. There is no mail when all is well, and none if the cron job itself stops, so look in the folder now and then.

Admins can also make a backup and download one on the **Backup Data** page. Downloads are always encrypted.

- **Included:** the database and `storage/app/public` (images from before Google Drive was used).
- **Not included:** images on Google Drive (there is no second copy), `.env` and the code.

Keep `BACKUP_ARCHIVE_PASSWORD` and `APP_KEY` in a password manager, not only on the server. Without the first, the backups cannot be opened; without the second, users with two-factor login cannot log in after a restore.

After deploying, run `php artisan backup:run` and `php artisan backup:monitor` once by hand, as the web server user (files created by root can block the daily run), to see that they work.

**Test a restore** after the first backup and every few months, on another computer and never on the live database:

1. Download the newest zip from Drive.
2. Extract it with [7-Zip](https://www.7-zip.org/) and the archive password from your password manager. Many built-in zip tools cannot open encrypted archives.
3. Load the file in `db-dumps/` into a new, empty database:
   ```bash
   createdb diva_restore_test
   psql -d diva_restore_test -f db-dumps/postgresql-YOUR_DATABASE.sql
   # MySQL: mysql diva_restore_test < db-dumps/mysql-YOUR_DATABASE.sql
   ```
   PostgreSQL errors about a missing role are harmless here; other errors are not.
4. Check that recent services and customers are there, then delete the test database and the extracted files.

## ✅ Checks

GitHub runs these on every pull request and every push to `main` (`.github/workflows/ci.yml`): the tests on SQLite, MySQL and PostgreSQL, Pint, the type check, ESLint, Prettier, the build, and the audits of the PHP and npm packages.

To run them yourself: `php artisan test`, `vendor/bin/pint --test`, `npm run types:check`, `npm run lint:check`, `npm run format:check`, `npm run build`, `composer audit` and `npm audit`. The tests need a finished build. On your own computer they always use a temporary SQLite database.

## 🛠️ Tech Stack

- **Backend:** Laravel
- **Frontend:** React, Inertia.js
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **3D Graphics:** React Three Fiber & Drei

---
*Created for Diva AC.*
