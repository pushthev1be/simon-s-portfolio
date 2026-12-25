---
name: backend-repo-scaffold
description: >
  Build and fix Node.js/Express backends. Use when standing up a new API or microservice, which gets one standard runnable
  structure, and when fixing server errors, 500s, hanging requests, webhook failures or CORS issues in an existing one, which
  gets the smallest fix that works in the project's own structure. Also use when the user asks to refactor a messy backend or
  pastes a server error or stack trace.
---

# Backend repo scaffold

First decide which job this is, because they need opposite things:

| The user wants | Do this |
|---|---|
| Something fixed in a backend that exists | **Fix**: smallest change that works. Don't restructure. |
| A new service or API | **New service**: the full structure below. |
| A refactor, asked for in words | **Refactor**: move to the structure in steps, with the same behaviour. |

If it isn't clear, it's a fix. A messy project isn't a request to tidy it.

## Fix

1. **Find the cause before changing code**, and say it in one to three sentences. If the evidence fits more than one cause (CORS,
   auth or a missing setting, say), name the one it supports and what would confirm it.
2. **Make the smallest change that fixes it**, in the files and style already there. Don't add folders, layers, packages, health
   routes, startup checks or a new error handler unless the bug can't be fixed without them.
3. **Look for the same bug nearby.** Search for other places with the same shape. Fix them if it's the same small change;
   otherwise list them.
4. **Prove it.** Reproduce the failure and run it again after the change. If you can't, say what is untested and how to check.
5. **Report**: the cause, the files and lines changed, and how it was checked. Mention anything else worth improving in a line
   or two at the end, as an offer. Don't do it.

Deliver edits to the real files. If the user only pasted a snippet, give back the corrected snippet and say where it goes.

## New service

```
service-name/
├── index.js              # start: check settings → middleware → routes → error handler → listen
├── package.json
├── .env.example          # every setting the code reads, with placeholder values
├── routes/{resource}.routes.js
├── controllers/{resource}.controller.js   # request and response only
├── services/{resource}.service.js         # business logic and data
├── middleware/errorHandler.js
└── config/               # one file per outside client (database, payments), created once
```

For one or two endpoints with no database, put it in fewer files and say so.

- Use what the user names. Otherwise Node.js and Express, with as few packages as possible: built-in `fetch` and `Date` cover most
  needs.
- **Check settings at startup.** Exit with a list of the missing names. A silent `undefined` key becomes a confusing 500 later.
- **Check input at the edge.** Bad input gets a 400 that says what is wrong; something missing gets a 404.
- **One error handler, last.** Log the full error on the server, and send `{ error: message }` with the right status. For a 500,
  send a general message, never the stack or internal details.
- **Add `GET /health`** so the host can tell that it is running.
- It must run with `npm install && node index.js` and a filled `.env`. Start it and call every endpoint before handing over.

## Refactor

Agree the target structure first. Move one resource at a time, keep every route, status and response the same, and check them before
and after. Don't mix in bug fixes; list the ones you find.

## Express traps

- **Signed webhooks need the raw body.** Mount `express.raw({ type: 'application/json' })` on that route *before* `express.json()`.
  Otherwise the signature check fails with the right secret.
- **Webhooks arrive more than once.** Handling the same event twice must not charge, credit or send twice.
- **Express 4 doesn't catch errors from async handlers**, so the request hangs. Pass them to `next`, or wrap the handler:
  `const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);` Express 5 does this itself.
- **CORS errors are often another error in disguise.** A crash or 500 sent without CORS headers shows up as CORS in the browser.
  Check the server log first.
- **Create database and payment clients once** and import them, not once per request.

## Always

- Never write real keys into code or examples. If the user pastes a live key, tell them to replace it.
- Admin or service keys stay on the server.
- Say plainly what wasn't run or tested.
