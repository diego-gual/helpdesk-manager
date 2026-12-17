# Helpdesk Manager

A simple web app to report IT problems and answer them. Built with HTML, CSS, JavaScript and Node.js (Express, express-session, Multer)

Users send a request with a description and a screenshot. An admin logs in, sees all requests and replies to them. Answered requests show up on the public page.

This is a test version I made to learn

![Demo](capturas/demo.gif)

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
