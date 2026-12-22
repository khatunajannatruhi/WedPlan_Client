# WedPlan — Wedding Planning Platform (Client)

A refined, role-based wedding planning marketplace built with **Next.js 15**, **Tailwind CSS**, **ShadCN UI**, **Framer Motion**, **Better Auth**, and **Stripe Checkout**.

## Important Features

- **Editorial Wedding Marketplace**: Discover approved wedding services across 6 curated categories with advanced search, category/location filtering, and ascending/descending price sorting.
- **Role-Based Authentication (Better Auth)**: Email/password registration with live password strength validation, role selection (`Customer` / `Vendor`), ImgBB profile photo upload, and Google OAuth with safe account linking. Admin signup is strictly blocked publicly.
- **Customer Experience**: Explore service details with multi-image galleries, submit booking requests with duplicate-date prevention, track statuses, and cancel pending requests.
- **Vendor Studio Dashboard**: Add/update/delete services (with ImgBB file uploads), monitor approval status, manage booking requests (accept/reject), and upgrade from the 3-service Free plan to Unlimited Premium via Stripe Checkout.
- **Admin Governance Dashboard**: View platform metrics, search/filter/block/unblock users, review and moderate vendor services, and inspect read-only Stripe transactions.
- **Security First**: Server-verified JWTs issued from real Better Auth sessions, protected private/dashboard routes, strict role guards preventing cross-role URL access, and verified webhook-only Premium activation.

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Styling & UI**: Tailwind CSS v3 + ShadCN-style Radix UI primitives + Lucide Icons
- **Animations**: Framer Motion
- **Authentication**: Better Auth + Google OAuth + JWT bridge
- **Notifications**: Sonner Toast
- **HTTP Client**: Axios

## Repositories & Live Links

- **Client Repository**: https://github.com/khatunajannatruhi/WedPlan_Client
- **Server Repository**: https://github.com/khatunajannatruhi/WedPlan_Server
- **Live Website Link**: *(Add your deployed WedPlan client Vercel URL here)*
- **Server API Link**: *(Add your deployed WedPlan server Vercel URL here)*

## Installation & Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/khatunajannatruhi/WedPlan_Client.git
   cd WedPlan_Client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_API_URL`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, `JWT_SECRET`, and Google OAuth credentials.

4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Environment Variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of `WedPlan_Server` (e.g. `http://localhost:5000`) |
| `NEXT_PUBLIC_APP_URL` | Public URL of `WedPlan_Client` (e.g. `http://localhost:3000`) |
| `BETTER_AUTH_URL` | Auth base URL (same as client URL) |
| `BETTER_AUTH_SECRET` | Better Auth secret (must match server `JWT_SECRET`) |
| `JWT_SECRET` | Shared secret for issuing backend API JWTs |
| `MONGODB_URI` | MongoDB Atlas connection string (shared with server) |
| `MONGODB_DB_NAME` | Database name (default: `wedplan`) |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |

## Deployment Notes (Vercel)

1. Import `WedPlan_Client` into Vercel.
2. Configure all environment variables from `.env.example`, setting `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` to your deployed Vercel domain and `NEXT_PUBLIC_API_URL` to your deployed server domain.
3. Add `https://<your-client>.vercel.app/api/auth/callback/google` to Google Cloud Console Authorized Redirect URIs.
4. Reloading any route (including private dashboard routes and `/services/[id]`) works seamlessly with Next.js App Router.
