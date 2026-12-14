# MediRemind – Free Medicine Catalogue Integration

This package adds a free public medicine-name search to your existing React + Spring Boot + MySQL MediRemind project.

## API selected: RxNorm (U.S. National Library of Medicine)

- Official API documentation: https://lhncbc.nlm.nih.gov/RxNav/APIs/RxNormAPIs.html
- API base: https://rxnav.nlm.nih.gov/REST
- Cost: free public API; no API key is required for the basic search endpoint.
- Search endpoint added to MediRemind: `GET http://localhost:8080/api/catalog/search?q=ibuprofen`

The Java backend calls RxNorm. The React Order Medicine page now includes a medicine catalogue search and lets the user add a selected catalogue name to their own MediRemind medicine list.

## Important limitation – this is NOT a real pharmacy ordering API

RxNorm is a normalized medicine terminology/reference database. It does **not** provide Indian pharmacy inventory, Indian brand availability, MRP, local stock, delivery serviceability, prescription validation, payments, or medicine delivery. Adding a catalogue result to My Medicines only saves a reminder entry in your own MediRemind database. The existing checkout below remains a demonstration/local order workflow and does not send an order to a pharmacy.

Do not treat a catalogue match as medical advice or as confirmation that two products are interchangeable. Confirm the exact medicine, strength, dosage form and prescription with a qualified pharmacist/clinician. RxNorm primarily represents U.S. drug terminology, so Indian brand names may be absent.

## Setup

1. Extract this package.
2. Copy the updated `backend` project over your existing backend (keep a backup first).
3. In `backend/src/main/resources/application.properties`, set your actual MySQL username/password. Prefer environment variables `DB_USERNAME` and `DB_PASSWORD`.
4. Start MySQL and ensure the existing `mediremind_db` database is available.
5. Open a terminal in `backend` and run:
   ```bash
   mvn spring-boot:run
   ```
6. In a second terminal, open `frontend/mediremind frontend` and run:
   ```bash
   npm install
   npm run dev
   ```
7. Open the React app and go to **Order Medicine**. Search for a medicine such as `ibuprofen` or `metformin`.

## Test the backend directly

Open this in a browser after starting Spring Boot:

`http://localhost:8080/api/catalog/search?q=ibuprofen`

Expected JSON structure:

```json
{
  "query": "ibuprofen",
  "source": "RxNorm – U.S. National Library of Medicine",
  "results": [
    { "rxcui": "...", "name": "...", "score": "...", "source": "RxNorm" }
  ],
  "notice": "Catalogue reference only..."
}
```

The exact returned results depend on the live RxNorm dataset and may change.

## Files changed

- Backend: `src/main/java/com/mediremind/MedicineCatalogController.java` (new)
- Frontend: `src/api.js` (adds `catalogSearch`)
- Frontend: `src/features/orders/Orders.jsx` (adds search UI and add-to-medicines action)

Existing login, medicine reminders, MySQL storage and other screens are retained.
