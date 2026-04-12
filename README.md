# Mini CRM - Client Lead Management System

Simple full-stack CRM to manage leads from website contact forms.

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)

## Features

- Add and list leads (`name`, `email`, `source`, `status`)
- Update lead status (`new`, `contacted`, `converted`)
- Add notes and follow-up dates per lead
- Optional admin protection using `x-admin-key` header

## Project Structure

- `backend/` - API server and MongoDB models/routes
- `frontend/` - UI files (`index.html`, `style.css`, `app.js`)

## Run Locally

1. Start MongoDB locally (default URI used: `mongodb://127.0.0.1:27017/mini_crm`)
2. Backend setup:
   - `cd backend`
   - `copy .env.example .env`
   - Update `.env` values if needed
   - `npm install`
   - `npm start`
3. Frontend:
   - Open `frontend/index.html` in browser
   - or serve with a static server:
     - from `frontend/`: `npx serve .`

## API Endpoints

- `GET /api/health`
- `GET /api/leads`
- `POST /api/leads`
- `PATCH /api/leads/:id/status`
- `POST /api/leads/:id/notes`

When `ADMIN_KEY` is set in backend `.env`, send header:

- `x-admin-key: <your_admin_key>`

