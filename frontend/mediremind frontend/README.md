# MediRemind (React)

A smart medicine reminder app: landing page, login/sign-up, dashboard, medicines, schedule, calendar, dose history, analytics, refill orders, profile and settings. Built with React 18 and Vite.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

Requires Node.js 18 or newer.

## Structure

```
src/
  main.jsx                 React entry point and global stylesheet
  App.jsx                  Application shell, session state and React Router
  features/
    dashboard/             Dashboard feature
    medicines/             Medicine management
    schedule/              Medication schedule
    calendar/              Calendar view
    history/               Dose history
    analytics/             Adherence analytics
    orders/                Refill orders
    profile/               User profile
    settings/              Application settings
    index.js               Feature exports
  Landing.jsx              Landing page
  Auth.jsx                 Login and sign-up
  modals.jsx               Shared medicine, refill and notification modals
  ui.jsx                   Shared UI components
  utils.js                 Helpers, sample data and localStorage
  styles.css               Shared, formatted application styles
```

Navigation uses React Router with public routes (`/`, `/login`, `/signup`) and protected app routes under `/app`.

## Notes

- This is a prototype. Data and accounts are saved only in the browser's localStorage.
- Passwords are stored as SHA-256 hashes for the demo login. A real app needs a backend.
- "Continue with demo account" signs in with the sample data.
- Not a substitute for professional medical advice.


## Java + MySQL backend integration
This frontend has been updated to use the Java backend for signup/login and medicine CRUD. Start the Spring Boot backend on port 8080 before starting Vite. The browser calls `http://localhost:8080/api`. For local development, Vite runs on `http://localhost:5173`. The current backend starter passes userId as a query parameter for coursework only; replace with authenticated JWT/session identity before deployment.
