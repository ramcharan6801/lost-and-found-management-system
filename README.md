# Lost & Found Management System

A full-stack web application for reporting, browsing, and resolving lost and found items on a campus or organization. Built with a Node.js/Express REST API backend and a Tailwind CSS + Vite frontend, backed by Supabase for real-time data storage and image uploads.

## Live Demo
_(Add your deployed link here once hosted, e.g. Vercel / Render)_

## Features

- Report a lost or found item with title, category, description, location, and contact info
- Upload a photo of the item (stored via Supabase Storage)
- Browse all reported items in a responsive grid
- Real-time search by title
- Filter items by status (Lost / Found) and category
- Mark items as resolved once claimed/returned
- RESTful API with proper error handling

## Tech Stack

**Frontend**
- HTML5, Tailwind CSS
- Vanilla JavaScript
- Vite (build tool / dev server)

**Backend**
- Node.js, Express.js
- RESTful API design

**Database & Storage**
- Supabase (PostgreSQL database)
- Supabase Storage (image uploads)
- Row Level Security (RLS) policies

## Project Structure

```
lost-and-found/
├── backend/
│   ├── config/
│   │   └── supabase.js       # Supabase client setup
│   ├── routes/
│   │   └── items.js          # Item CRUD API routes
│   ├── server.js             # Express app entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.js           # App logic (fetch, render, form handling)
│   │   └── style.css         # Tailwind entry point
│   ├── index.html            # App markup
│   └── package.json
├── supabase-schema.sql       # Database schema & policies
└── README.md
```

## API Endpoints

| Method | Endpoint          | Description                              |
|--------|-------------------|-------------------------------------------|
| GET    | `/api/items`      | List items (supports `status`, `category`, `search` query params) |
| POST   | `/api/items`      | Create a new item (supports image upload via `multipart/form-data`) |
| PATCH  | `/api/items/:id`  | Update an item (e.g. mark as resolved)   |

## Getting Started

### Prerequisites
- Node.js (v18+)
- A free [Supabase](https://supabase.com) account

### 1. Clone the repo
```bash
git clone https://github.com/ramcharan6801/lost-and-found-management-system.git
cd lost-and-found-management-system
```

### 2. Set up Supabase
1. Create a new Supabase project
2. Run the SQL in `supabase-schema.sql` via the Supabase SQL Editor to create the `items` table, RLS policies, and storage bucket
3. Copy your Project URL and `service_role` key from Project Settings → API

### 3. Backend setup
```bash
cd backend
npm install
```
Create a `.env` file:
```
PORT=5001
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_BUCKET=item-images
```
Run the server:
```bash
node server.js
```

### 4. Frontend setup
```bash
cd ../frontend
npm install
npm run dev
```
Visit `http://localhost:5173`

## Security Notes
- Row Level Security (RLS) is enabled on the `items` table and storage bucket
- Environment variables keep Supabase secret keys out of version control
- User input is escaped on render to prevent XSS
- Image uploads are restricted by file size and MIME type at the storage layer

## Future Improvements
- User authentication (so only the reporter can edit/resolve their own item)
- Email notifications when a matching item is reported
- Pagination for large item lists
- Admin dashboard for moderation

## Author
Ram Charan Ayyala
