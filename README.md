# Yu-Gi-Oh Front

**Yu-Gi-Oh Front** is the frontend of the [Yu-Gi-Oh API](https://git.ismaydogmus.fr/isma91/yu-gi-oh-api) (v2).

Next.js 14 with the Pages Router (deliberate choice, no App Router), MUI 5, axios.

## Run the project

### Create the .env file

Copy `.env.example` to `.env` (or `.env.local` in development):

- `NEXT_PUBLIC_API_BASE_URL`: url of the API, without trailing slash.
- `NEXT_PUBLIC_LOCALSTORAGE_KEY`: prefix of the localStorage keys (session and card language).
- `NEXT_PUBLIC_ADMIN_ROLE_NAME`: same value as `ROLE_ADMIN` in the `.env` of `yu-gi-oh-api`, it shows the admin menu.
  The API checks the role on every request, this value only hides pages a user cannot use.

The `NEXT_PUBLIC_*` values are read at build time: rebuild after changing them.

### Install dependencies

`npm install`

### Development

`npm run dev`, `npm run lint`, `npm run typecheck`.

### Build and run in production

`npm install pm2 -g` once, then `npm run prod` (port 3003, see `pm2.config.js`).

## Authentication

Login returns a JWT valid 15 minutes and a refresh token valid 7 days, usable once. Both are kept in the localStorage.
When a request gets a 401, the front calls `POST /user/refresh-login` once (shared by the requests failing at the same time),
stores the new tokens and replays the request. If the refresh fails, the session is removed and the user goes back to the login page.

## Structure

- `api/`: axios client (`client.ts`, form-data with nested arrays, refresh) and one object per domain (`index.ts`).
- `types/`: types of the API responses.
- `lib/`: providers (theme, snackbar, auth, card language), session storage, hooks, helpers.
- `components/`: layout, card search, deck and collection editors, shared components.
- `pages/`: one file per route.

Cards are displayed in english or french (menu switch), the interface is in english.
