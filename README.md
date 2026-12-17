# Helpdesk Manager

A simple web app to report IT problems and answer them. Built with HTML, CSS, JavaScript and Node.js (Express, express-session, Multer)

Users send a request with a description and a screenshot. An admin logs in, sees all requests and replies to them. Answered requests show up on the public page.

This is a test version I made to learn

![Demo](capturas/demo.gif)

## Live demo

https://helpdesk-manager.onrender.com

Admin panel: https://helpdesk-manager.onrender.com/login.html

- User: `demo`
- Password: `helpdeskdemo-2026`

Notes:

- This is a public demo. Please don't upload personal information.
- Data (requests and images) resets when the server restarts.
- The first load can take about a minute because the free server goes to sleep when nobody uses it.

## Run it

Needs Node.js 18.11 or newer.

Copy `.env.example` to `.env` (the admin user, password and session secret are read from there):

```
cp .env.example .env
```

On Windows CMD use `copy .env.example .env`. Then:

```
npm install
npm start
```

Open http://localhost:3000

To restart the server automatically when you change the code, use `npm run dev` instead of `npm start`.

## Admin login

Go to http://localhost:3000/login.html

Use the values from your `.env`. With the example file: user `admin`, password `1234`. Change them if you use this for anything other than a local test.

Uploads: only PNG and JPG images, up to 5 MB.
