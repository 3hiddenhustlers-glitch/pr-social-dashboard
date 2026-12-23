# PR.SOCIAL Worker Desk (starter)

This is a local browser dashboard with a private Node.js backend. The API token is read only by the server from `.env` and is never sent to the browser.

## Requirements
- Node.js 18 or newer
- Your PR.SOCIAL API token

## Run
1. Extract the ZIP.
2. Copy `.env.example` to `.env`.
3. Put your own token in `PR_SOCIAL_API_TOKEN` in `.env`. Do not send it to anyone or commit `.env`.
4. Open a terminal in this folder and run `npm start`.
5. Open `http://localhost:3000` in your browser.

## Included API calls
- `GET /health` (no token, as documented)
- `GET /services`
- `GET /accounts`
- `GET /accounts/limits`
- `POST /accounts/add` (JSON payload entered by you)

The screenshot supplied documents these paths and the `api_token` query parameter. The exact schemas for account linking and task/order methods are not visible in the supplied overview screenshot, so this starter deliberately does not guess them or submit tasks automatically. Add those only after checking the exact method/field documentation in PR.SOCIAL.

## Security
- Keep `.env` private.
- Run locally on a trusted device. Do not deploy this starter publicly as-is.
- Do not paste your API token into the browser page or share it in chat.
