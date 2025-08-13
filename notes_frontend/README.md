# Angular Notes Frontend

This app implements a modern, accessible Notes UI:
- Sidebar with search, quick create, list of notes (sorted by last updated)
- Main editor panel to view/edit notes
- Create, edit, delete, list, view details, and search features
- Light modern theme using the specified palette:
  - primary: #1976D2
  - secondary: #424242
  - accent: #FFC107

## Run locally

```bash
ng serve
```

By default runs on http://localhost:3000/ per angular.json config.

## Backend integration (placeholder)

The app ships with local persistence via localStorage. All HTTP calls are prepared and clearly marked as placeholders within `NoteService`. To integrate a backend later:

1. Expose your backend base URL using a meta tag in `src/index.html`:
   ```html
   <meta name="api-base-url" content="https://your-backend-host/api">
   ```
2. In `NoteService`, uncomment and adjust the HttpClient calls where indicated.
3. Ensure CORS and endpoints:
   - GET    /notes
   - POST   /notes
   - PUT    /notes/:id
   - DELETE /notes/:id

No secrets are hardcoded. Do not edit the .env file directly. If environment variables are required for deployment, configure them per your platform and map into the meta tag above at build/deploy time.

## Accessibility

- Proper roles and labels are used in sidebar and editor
- Keyboard focus styles are clearly visible

## Development notes

- Standalone components (Angular 16+ pattern)
- HttpClient is provided for future backend use
- SSR-safe: localStorage and document access guarded by platform checks
