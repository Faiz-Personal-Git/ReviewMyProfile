# ReviewMyProfile

ReviewMyProfile is a React storefront backed by an Express and MongoDB API.

## Run locally

1. Copy `.env.example` to `.env` in the project root. Set `VITE_API_BASE_URL` if the backend is not using `http://localhost:5000/api/v1`.
2. Configure `backend/.env` with MongoDB, JWT, and frontend CORS settings. `CLIENT_URL` should include the Vite origin, normally `http://localhost:5173`.
3. Start the backend from the `backend` directory with `npm run serve:prod`.
4. Start the frontend from the project root with `npm run dev`.

The sign-up page calls `POST /users/signup`, then signs the new customer in through `POST /auth/signin`. Sign-in stores the returned bearer token and user data in `sessionStorage` for the current browser tab. Sign-out clears that local session.

## Google Review Card subscription checkout

The current first offer is a Google Review Card subscription for ₹99/month. After account creation, customers are sent to `/payment`, where the offer is loaded from the API and the server creates a Razorpay subscription before opening Checkout. The server verifies the Checkout signature and confirms the subscription state before granting dashboard access. Subscription lifecycle events are synchronized through the Razorpay webhook.

Before the first checkout:

1. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`. Keep the secret on the backend only.
2. From the `backend` directory, run `npm run seed:google-review` once to create/update the initial Google Review Card product and ₹99/month plan in MongoDB.
3. Add a Razorpay webhook pointing to `https://<your-api-host>/api/v1/payments/razorpay/webhook`. Subscribe to `subscription.authenticated`, `subscription.activated`, `subscription.charged`, `subscription.halted`, `subscription.paused`, `subscription.resumed`, `subscription.cancelled`, and `subscription.completed`; put its signing secret in `RAZORPAY_WEBHOOK_SECRET` in `backend/.env`.

Razorpay requires a fixed billing-cycle count for subscriptions. This integration configures 1,200 monthly cycles (100 years, Razorpay's documented duration cap) to approximate an ongoing monthly plan. The customer can review the recurring terms in Checkout before authorizing.

## Google Review Card assets and feedback

Business logos upload to `POST /api/v1/google-review/logo`. The backend accepts JPG, PNG, and WebP up to 5 MB, converts the image to WebP, saves it under `backend/uploads/logos`, and stores the relative path on the business record. Keep `backend/uploads` on persistent writable storage in production. Set `CLIENT_URL` to the public frontend URL before generating card QR links.

Each saved card gets a public `/review/:code` destination and a generated QR image in its dashboard. The public page logs QR/NFC scans, saves the 1–5 star rating and message, copies the message when the browser allows clipboard access, and opens the business's Google Review link in a separate tab. The app shows its thank-you page in the original tab so the customer can return to it after Google. Google does not provide a reliable signal that a review was posted, so the app cannot verify completion or force Google's page to redirect back. Program NFC tags with the NFC destination shown in the dashboard.

## API configuration

Set `VITE_API_BASE_URL` to the API base path, including `/api/v1`. Vite embeds this value at build time, so set the production API URL before building the frontend for deployment.

## Contact data encryption

The backend encrypts saved email addresses and phone numbers with AES-256-GCM. Set `CONTACT_DATA_ENCRYPTION_KEY` in `backend/.env` and in the production backend environment. Generate a 32-byte key with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. Keep the same key backed up securely: existing encrypted values cannot be decrypted after the key is lost or changed.

Before deploying this change to a database that already contains customer data, set the key and run `npm run encrypt:contact-data` from `backend` once. The migration encrypts existing email and phone fields, including nested profile contact data and order shipping snapshots, and builds the email and phone lookup indexes needed for sign-in and duplicate-account checks. It checks for duplicate account emails and phone numbers before changing records. Back up the database before running it.
