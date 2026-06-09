# Rizco Admin Panel

This is a standalone, lightweight admin dashboard built with React, TypeScript, Vite, and Vanilla CSS, designed to manage database content for `rizcopower.com` via Supabase.

## Features

- **Authentication Guard:** Protected routes with local session verification (`admin@gmail.com` / `admin@123`).
- **Interactive Overview Dashboard:** Displays total counts for products, gallery items, hero slides, and client reviews.
- **Products Management:** CRUD operations with features list serialization and image uploads to the `products` Supabase Storage bucket.
- **Gallery Management:** Upload and manage gallery pictures categorized by project types.
- **Homepage Slides Management:** Add, edit, delete, and toggle active slideshow banners.
- **Reviews Management:** Manage customer testimonials and star ratings (1-5 stars).
- **Site Settings Management:** Sync phone numbers, emails, brand logo, and edit up to 3 branch coordinates/addresses.

---

## Getting Started

### Local Development

1. Navigate to the admin panel folder:
   ```bash
   cd rizco-admin-panel
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root of the project with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Launch the development server:
   ```bash
   npm run dev
   ```

---

## Deployment to Vercel

To deploy this project to Vercel as a standalone dashboard:

1. **Upload the code to a separate GitHub Repository:**
   ```bash
   cd rizco-admin-panel
   git init
   git add .
   git commit -m "Initial commit: Standalone Rizco Admin Panel"
   git remote add origin <your-github-repo-url>
   git branch -M main
   git push -u origin main
   ```

2. **Configure project on Vercel:**
   - Log into [Vercel](https://vercel.com) and click **Add New -> Project**.
   - Import your newly created repository `rizco-admin-panel`.
   - **Framework Preset:** Vite (automatically detected).
   - **Root Directory:** `./` (default).
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

3. **Configure Environment Variables in Vercel settings:**
   Add the following variables under **Settings -> Environment Variables**:
   
   | Key | Value | Description |
   | --- | --- | --- |
   | `VITE_SUPABASE_URL` | `https://gijzzqyysxvknnasxmit.supabase.co` | Your Supabase Project API URL |
   | `VITE_SUPABASE_ANON_KEY` | `sb_publishable_GVyMsQeaevDMsiPSju4TvQ_DwLTVd15` | Your Supabase Publishable Anon Key |

4. Click **Deploy**. Vercel will build and deploy your standalone admin panel!
