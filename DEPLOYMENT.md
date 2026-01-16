# Deployment Guide

## GitHub
The source code is hosted at: [https://github.com/kumesha02/TO-DO](https://github.com/kumesha02/TO-DO)

## Vercel Deployment (Recommended)

1.  **Create a Vercel Account**: Go to [vercel.com](https://vercel.com) and sign up with GitHub.
2.  **Import Project**:
    *   Click "Add New..." -> "Project".
    *   Select the `TO-DO` repository.
3.  **Environment Variables**:
    *   In the configuration step, add the following environment variables (matches your local `.env` but with production values):
    *   `BETTER_AUTH_SECRET`: Generate a random string (e.g., using `openssl rand -base64 32` or an online generator).
    *   `BETTER_AUTH_URL`: Your Vercel URL (e.g., `https://your-project.vercel.app`).
    *   `DATABASE_URL`: **Important!** You need a PostgreSQL database.
        *   **Option A (Vercel Postgres)**: Click "Storage" tab in Vercel project -> Create Database -> Connect. Vercel will automatically add `POSTGRES_PRISMA_URL` etc.
        *   **Option B (Neon/Supabase)**: Create a free DB, get the connection string, and paste it here as `DATABASE_URL`.

4.  **Database Migration**:
    *   Since we used SQLite initially, you need to change the provider in `prisma/schema.prisma` to `postgresql` before deploying for real production use.
    *   **However**, for a quick demo with non-persistent data (it will reset often), you can keep SQLite, but Vercel doesn't support writing to it persistently.

## Render Deployment

1.  Connect your GitHub repo to Render.
2.  Select "Web Service".
3.  Build Command: `npm install && npx prisma generate && npm run build`
4.  Start Command: `npm start`
5.  Add Environment Variables as above.
