---
applyTo: "frontend/src/**"
---

# Frontend source conventions

- Keep App Router pages/layouts in `app/`, reusable UI in `components/` and the
  typed API client in `lib/api.ts`. Use `@/` imports for `src/`.
- Add `"use client"` where hooks, event handlers or browser APIs require it,
  rather than making every component a client component.
- Keep TypeScript strict and type component props and API shapes explicitly.
  Use the existing React hooks and callback props; avoid adding state libraries
  or other abstractions without a concrete task need.
- Route backend calls through `frontend/src/lib/api.ts`, never direct `fetch`
  calls in components. Keep request/response types there and surface HTTP failures
  as useful errors. `NEXT_PUBLIC_API_URL` overrides the default API URL;
  coordinate URL changes with backend CORS.
- Preserve loading, empty, validation, submitting and error states where relevant.
  Prevent repeated submissions while saving, retain input on failure and refresh
  the customer list after successful creation, as `app/page.tsx` does.
- Use labelled native inputs, semantic buttons/links and accessible error
  associations (`aria-describedby`, `aria-invalid`, `role="alert"` where appropriate).
  Keep client validation consistent with backend rules; it does not replace them.
- Follow neighbouring CSS modules for component/page styles and `app/globals.css`
  for shared styling. Do not introduce a UI framework for isolated changes.

## References and checks

Use `frontend/src/components/AddCustomerForm.tsx` and `frontend/src/app/page.tsx`
as interaction examples, and `frontend/src/lib/api.ts` for HTTP behaviour.
From the repository root, run `npm run lint --prefix frontend`,
`npm test --prefix frontend` and `npm run build --prefix frontend`.
The existing frontend smoke-test rule also requires live browser verification.
