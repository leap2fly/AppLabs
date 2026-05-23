# Shopify Daily Order & Carton Calculation App

This app provides automated daily reports sent to WhatsApp, Telegram, or Twilio, helping merchants manage vegetable cartons and other bulk packaging.

## Core Logic
- **Carton Calculation**: Total Weight / Carton Weight, rounded UP to the nearest whole number.
- **Product Matching**:
    - **Product/Variant**: Exact match by Shopify ID.
    - **Tags**: Matches if the Shopify product contains the specified tag.
    - **Keyword**: Case-insensitive partial match on the product title (minimum 3 characters required).

## Multi-Tenancy & Security
- **Data Isolation**: All data (Categories, Settings, Sessions) is indexed and filtered by `shop` domain.
- **Secure Sessions**: Uses `@shopify/shopify-app-session-storage-prisma` for robust session management.

## Setup Instructions

### 1. Installation
After installing the app on a store, the merchant should:
1. Navigate to **Category Master**.
2. Create categories (e.g., "Tomatoes") and set the "Carton Weight" (e.g., 5kg).
3. Use the "Select Products" or "Add Keyword/Tag" to link products to the category.

### 2. Messaging Configuration
Go to the **Settings** tab to:
- Select a Messaging Provider (**Telegram**, **Twilio**, or **Dummy** for logs).
- Enter the destination **Group ID** or **Chat ID**.
- Enter API credentials (Bot Token for Telegram, SID/Token for Twilio).
- Configure the **Report Time** and **Timezone**.

## Developer Deployment (Heroku)

1. **Environment Variables**:
    - `SHOPIFY_API_KEY`: Your Shopify App API Key.
    - `SHOPIFY_API_SECRET`: Your Shopify App API Secret.
    - `SCOPES`: `read_products,read_orders`.
    - `HOST`: Your Heroku app URL.
    - `DATABASE_URL`: Heroku Postgres URL (or use the default SQLite `file:./dev.db`).

2. **Prisma Setup**:
    - Run `npx prisma migrate deploy` in the `web` directory after deployment to initialize the database.

3. **Scheduler**:
    - The app uses `node-cron` to check schedules every minute. Ensure the Heroku app doesn't sleep (use a Hobby/Professional dyno or an external ping service).
