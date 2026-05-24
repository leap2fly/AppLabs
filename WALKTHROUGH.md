# Comprehensive Walkthrough: Implementing and Testing your Shopify Carton Automation App

This guide will take you from a blank Shopify account to a fully functional, automated reporting system.

---

## Part 1: Shopify Partner Dashboard Setup

1.  **Create a Shopify Partner Account:** If you don't have one, sign up at [partners.shopify.com](https://partners.shopify.com).
2.  **Create a New App:**
    *   Log in to your Partner Dashboard.
    *   Click **Apps** > **Create app**.
    *   Select **Create an app manually**.
    *   Give your app a name (e.g., "Carton Automation").
3.  **Get API Credentials:**
    *   Once the app is created, go to **App setup**.
    *   Note your **Client ID** (API key) and **Client Secret** (API secret). You will need these for deployment.
4.  **Configure App Setup:**
    *   **App URL**: Set this to your hosted URL (e.g., `https://your-app-name.herokuapp.com`).
    *   **Allowed redirection URL(s)**: Add `https://your-app-name.herokuapp.com/api/auth/callback`.

---

## Part 2: Deployment (e.g., Heroku)

1.  **Prepare your environment variables:**
    *   `SHOPIFY_API_KEY`: Your Client ID.
    *   `SHOPIFY_API_SECRET`: Your Client Secret.
    *   `SCOPES`: `read_products,read_orders`.
    *   `HOST`: Your application URL (e.g., `https://your-app-name.herokuapp.com`).
2.  **Deploy the code:**
    *   Follow the instructions in the `README.md` to push the code to Heroku.
3.  **Initialize Database:**
    *   Run `heroku run npx prisma migrate deploy` to set up the database tables on Heroku.

---

## Part 3: Installation

1.  In your Shopify Partner Dashboard, go to **Apps** > Your App > **Test your app**.
2.  Select your **Development Store**.
3.  Click **Install app** when prompted in the Shopify Admin.

---

## Part 4: Populating Test Data

Since your store is empty, follow these steps to add data:

1.  **Import Products:**
    *   Download `test_products.csv` from this repository.
    *   In Shopify Admin, go to **Products** > **Import**.
    *   Upload the CSV and complete the import.
2.  **Generate Orders:**
    *   Open your app inside the Shopify Admin.
    *   Go to the **Settings** tab.
    *   Scroll to "Testing & Utilities" and click **Populate 2 Mock Orders**.
    *   This script will create two orders from the last 24 hours using the products you just imported.

---

## Part 5: Configuring the Automation

1.  **Define Categories:**
    *   Go to the **Category Master** tab in the app.
    *   Click **Add Category**.
    *   **Name**: `Tomatoes`.
    *   **Carton Weight**: `5`.
    *   **Included**: Checked.
    *   **Mapping**: Select "Tag" and enter `Vegetable`. (The test products have this tag).
    *   Click **Save**.
2.  **Configure Messaging:**
    *   Go to the **Settings** tab.
    *   **Messaging Provider**: Select `Telegram` (or `Dummy` if you just want to check server logs).
    *   **Telegram Bot Token**: (Get one from @BotFather on Telegram).
    *   **Chat ID**: Your Telegram group/chat ID.
    *   **Report Time**: Set a time 5 minutes from now for testing.
    *   **Timezone**: Your current timezone (e.g., `Asia/Kolkata` or `UTC`).
    *   Click **Save Settings**.

---

## Part 6: Testing the Workflow

1.  **Manual Verification:**
    *   On the **Settings** page, click **Send Test Report Now**.
    *   Check your Telegram/Console.
    *   **Expectation**: You should see a report showing:
        *   Total Orders: 2
        *   Tomatoes: 17 units => **4 cartons** (Calculation: 17/5 = 3.4, rounded up to 4).
2.  **Automated Verification:**
    *   Wait for the "Report Time" you set in Part 5.
    *   The app should automatically deliver the report without any manual intervention.

---

## Troubleshooting

- **App not loading?** Check that your `HOST` environment variable matches your browser URL exactly.
- **Report not sending?** Check the server logs (e.g., `heroku logs --tail`) to see if there are messaging provider errors.
- **Carton counts look wrong?** Ensure your products are correctly mapped to categories via Tags or Keywords (min 3 chars).
