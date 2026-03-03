# Brain Dashboard

Personal knowledge management and productivity dashboard for Nick and Dianna. Connects to your AI assistant's "brain" (markdown files), Supabase for structured data, and n8n for automation.

---

## Prerequisites

On your **Linux server**, make sure you have:

- **Docker** and **Docker Compose** installed
- **Git** installed
- **Node.js 22+** (only needed if running outside Docker for development)
- Ports **3000** (dashboard), **5432** (Postgres), and **8000** (Supabase API) available

---

## Step 1: Clone the Repository

SSH into your Linux server and clone:

```bash
cd ~
git clone <your-repo-url> brain-dashboard
cd brain-dashboard
```

---

## Step 2: Create Brain Directories

Each user gets their own brain directory, plus a shared folder:

```bash
sudo mkdir -p /home/brain/nick
sudo mkdir -p /home/brain/dianna
sudo mkdir -p /home/brain/shared

# Set ownership to your user (replace 'youruser' with your Linux username)
sudo chown -R youruser:youruser /home/brain
```

If you already have brain files from your AI assistant, move or symlink them:

```bash
# Example: if Nick's existing brain files are at /home/youruser/brain
mv /home/youruser/brain/* /home/brain/nick/
```

---

## Step 3: Set Up Supabase

You have two options. **Option A** is recommended for simplicity.

### Option A: Supabase CLI (Recommended)

Install the Supabase CLI:

```bash
npm install -g supabase
```

Initialize and start Supabase locally:

```bash
cd ~/brain-dashboard
supabase init
supabase start
```

After it starts, you'll see output like:

```
API URL: http://localhost:54321
anon key: eyJhbGciOiJI...
service_role key: eyJhbGciOiJI...
DB URL: postgresql://postgres:postgres@localhost:54322/postgres
Studio URL: http://localhost:54323
```

**Save these values** — you'll need them in Step 4.

Now run the migration files to create all tables:

```bash
# Connect to the Supabase Postgres instance and run migrations
psql "postgresql://postgres:postgres@localhost:54322/postgres" -f supabase/migrations/00001_initial_schema.sql
psql "postgresql://postgres:postgres@localhost:54322/postgres" -f supabase/migrations/00002_rls_policies.sql
psql "postgresql://postgres:postgres@localhost:54322/postgres" -f supabase/migrations/00003_seed_users.sql
```

### Option B: Docker Compose (Postgres Only)

If you prefer not to use the Supabase CLI, you can run just Postgres:

```bash
cd ~/brain-dashboard/docker

# Create a .env file with your passwords
cat > .env << 'EOF'
POSTGRES_PASSWORD=your-secure-password-here
BRAIN_HOST_PATH=/home/brain
N8N_WEBHOOK_SECRET=your-shared-secret-here
EOF

docker compose up supabase-db -d
```

Then run migrations:

```bash
psql "postgresql://postgres:your-secure-password-here@localhost:5432/brain_dashboard" -f ../supabase/migrations/00001_initial_schema.sql
psql "postgresql://postgres:your-secure-password-here@localhost:5432/brain_dashboard" -f ../supabase/migrations/00002_rls_policies.sql
psql "postgresql://postgres:your-secure-password-here@localhost:5432/brain_dashboard" -f ../supabase/migrations/00003_seed_users.sql
```

> **Note:** Option B gives you Postgres but not the full Supabase stack (Auth, PostgREST, Studio). For the full experience including the auth system, use Option A.

---

## Step 4: Create User Accounts

Open the Supabase Studio dashboard:

- **Option A:** `http://your-server-ip:54323` (Supabase CLI)
- **Option B:** You'll need to use the Supabase CLI or API to create users

### Create Nick's account:

Using the Supabase CLI:

```bash
# Via the Auth API (replace with your actual Supabase API URL and service role key)
curl -X POST 'http://localhost:54321/auth/v1/admin/users' \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nick@yourdomain.com",
    "password": "pick-a-secure-password",
    "email_confirm": true,
    "user_metadata": {
      "display_name": "Nick",
      "brain_directory": "nick"
    }
  }'
```

### Create Dianna's account:

```bash
curl -X POST 'http://localhost:54321/auth/v1/admin/users' \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dianna@yourdomain.com",
    "password": "pick-a-secure-password",
    "email_confirm": true,
    "user_metadata": {
      "display_name": "Dianna",
      "brain_directory": "dianna"
    }
  }'
```

### Update Telegram chat IDs (for n8n routing):

```sql
-- Run in Supabase Studio SQL editor or via psql
UPDATE profiles SET telegram_chat_id = 'NICK_TELEGRAM_CHAT_ID' WHERE brain_directory = 'nick';
UPDATE profiles SET telegram_chat_id = 'DIANNA_TELEGRAM_CHAT_ID' WHERE brain_directory = 'dianna';
```

### Create default dashboard layouts:

```sql
INSERT INTO dashboard_layouts (user_id, name, is_active, layout)
SELECT id, 'Default', true, '[]'::jsonb FROM profiles;
```

---

## Step 5: Configure Environment Variables

```bash
cd ~/brain-dashboard
cp .env.local.example .env.local
```

Edit `.env.local` with your values:

```bash
nano .env.local
```

```env
# Supabase — use the values from Step 3
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-from-step-3

# Service role key — used by n8n webhook to bypass RLS
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-from-step-3

# Brain directory — Docker mount point (don't change unless you change the volume mount)
BRAIN_DIR=/brain

# n8n integration — pick any shared secret, you'll use this same value in your n8n workflows
N8N_WEBHOOK_SECRET=pick-any-secret-string-here

# Only needed for docker-compose
POSTGRES_PASSWORD=your-postgres-password
JWT_SECRET=your-jwt-secret
BRAIN_HOST_PATH=/home/brain
```

---

## Step 6: Launch the Dashboard

### Option A: Docker (Production)

```bash
cd ~/brain-dashboard

# Build and start
docker compose up -d --build

# Check logs
docker compose logs -f dashboard
```

The dashboard will be available at `http://your-server-ip:3000`.

### Option B: Node.js Direct (Development)

```bash
cd ~/brain-dashboard
npm install
npm run dev
```

The dev server will be available at `http://localhost:3000` with hot reload.

### Option C: Dev Container (From your Mac Mini)

1. Open the project in VS Code on your Mac Mini
2. Install the "Dev Containers" extension
3. Set the environment variable for your brain path:
   ```bash
   export BRAIN_HOST_PATH=/home/brain
   ```
4. Open the Command Palette > "Dev Containers: Reopen in Container"
5. VS Code will build the container and forward port 3000

---

## Step 7: Configure n8n Workflows

Your n8n workflows can now push data to the dashboard via the webhook endpoint.

### Webhook URL

```
POST http://your-server-ip:3000/api/n8n/webhook
```

### Authentication Header

Every request must include:

```
X-N8N-Secret: your-shared-secret-from-env
```

### Example: Create a Todo from n8n

In your n8n workflow, add an **HTTP Request** node:

- **Method:** POST
- **URL:** `http://your-server-ip:3000/api/n8n/webhook`
- **Headers:**
  - `X-N8N-Secret`: `your-shared-secret`
  - `Content-Type`: `application/json`
- **Body:**

```json
{
  "event": "todo.create",
  "user_email": "nick@yourdomain.com",
  "payload": {
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "priority": 2,
    "scope": "daily",
    "due_date": "2026-03-05T18:00:00Z"
  }
}
```

### Available Events

| Event | Payload Fields | Description |
|-------|---------------|-------------|
| `todo.create` | `title`, `description`, `priority` (0-3), `scope` (daily/yearly/work/personal), `due_date` | Create a new todo |
| `todo.complete` | `title` | Mark a todo as completed by title |
| `reminder.create` | `title`, `description`, `remind_at`, `is_recurring`, `recurrence_rule` | Create a reminder |
| `goal.create` | `title`, `description`, `scope` (personal/work/health/learning/financial), `target_date` | Create a goal |
| `note.updated` | `brain_file_path`, `title`, `summary` | Sync note metadata after AI updates a brain file |
| `notification.push` | `title`, `message`, `type` (info/warning/success/error) | Push a notification to the dashboard |
| `file.added` | `name`, `file_type` (pdf/image/website/video/document), `url`, `brain_file_path`, `description` | Register a file reference |
| `widget.create` | `id`, `name`, `description`, `icon`, `fileName`, `sourceCode`, `defaultSize` | Create a custom dashboard widget |

### Routing by User

The `user_email` field determines which user the data belongs to:

- Nick's Telegram → n8n workflow → `"user_email": "nick@yourdomain.com"`
- Dianna's Telegram → n8n workflow → `"user_email": "dianna@yourdomain.com"`

Set this up in your n8n Telegram trigger by mapping the chat ID to the corresponding email.

---

## Step 8: Verify Everything Works

### 1. Login

Navigate to `http://your-server-ip:3000`. You should be redirected to the login page. Sign in as Nick.

### 2. Test Brain Files

Go to **Notes** in the sidebar. You should see the file tree from `/home/brain/nick/`. Create a new note and verify the file appears on disk.

### 3. Test n8n Webhook

From your server terminal:

```bash
curl -X POST http://localhost:3000/api/n8n/webhook \
  -H "X-N8N-Secret: your-shared-secret" \
  -H "Content-Type: application/json" \
  -d '{
    "event": "todo.create",
    "user_email": "nick@yourdomain.com",
    "payload": {
      "title": "Test todo from n8n",
      "scope": "daily"
    }
  }'
```

Go to **Todos** — you should see "Test todo from n8n".

### 4. Test User Isolation

Log out, log in as Dianna. You should NOT see Nick's todo. Dianna's Notes page should show files from `/home/brain/dianna/`.

### 5. Test Widgets

On the Dashboard home page, click **Add Widget**. Add a Todo widget and a Calendar widget. Arrange them. Refresh the page — your layout should persist.

---

## Project Structure Overview

```
brain-dashboard/
├── src/
│   ├── app/                    # Next.js pages and API routes
│   │   ├── api/brain/          # Brain filesystem read/write/search
│   │   ├── api/todos/          # Todo CRUD
│   │   ├── api/reminders/      # Reminder CRUD
│   │   ├── api/goals/          # Goal CRUD
│   │   ├── api/n8n/            # n8n webhook + SSE notifications
│   │   ├── api/widgets/        # Widget registry + layout
│   │   └── [page routes]       # Dashboard, Todos, Notes, Goals, etc.
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── layout/             # Sidebar, Header, DashboardShell
│   │   ├── widgets/            # Built-in + custom widgets
│   │   │   └── custom/         # AI-generated widgets land here
│   │   └── [feature]/          # todos, reminders, notes, goals, files
│   ├── lib/
│   │   ├── supabase/           # Client, server, middleware helpers
│   │   ├── brain/              # Filesystem operations + markdown parsing
│   │   ├── context/            # React Context providers
│   │   └── widget-system/      # Widget registry + dynamic loader
│   └── hooks/                  # Custom React hooks
├── supabase/migrations/        # Database schema + RLS + seed data
├── docker/                     # Full-stack docker-compose
├── Dockerfile                  # Production multi-stage build
├── docker-compose.yml          # Dashboard-only compose
└── middleware.ts               # Auth route protection
```

---

## Troubleshooting

**"Missing Supabase environment variables"**
Make sure `.env.local` exists and has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set. Restart the dev server after changing env vars.

**Brain files not showing**
Check that the brain directory is mounted correctly. Inside the Docker container, run `ls /brain/nick/` to verify files are visible.

**n8n webhook returns 401**
The `X-N8N-Secret` header must match `N8N_WEBHOOK_SECRET` in your `.env.local` exactly.

**Login redirects back to login**
Verify Supabase Auth is running and the user accounts were created with `email_confirm: true`. Check the browser console for errors.

**Widget layout not saving**
Make sure the `dashboard_layouts` table has a row for your user (see Step 4, "Create default dashboard layouts").
