# Testing Your Shopify App

Follow these steps to populate your store and verify the carton calculation logic.

## 1. Populate Products
1. Go to your **Shopify Admin** -> **Products**.
2. Click **Import**.
3. Upload the `test_products.csv` file provided in this repository.
4. This will add several vegetable products (Tomatoes, Carrots, etc.) with relevant tags like `Vegetable`.

## 2. Configure Categories in App
1. Open the app in your store.
2. Go to the **Category Master** page.
3. Create a category:
   - **Name**: Tomatoes
   - **Carton Weight**: 5
   - **Mapping**: Add a **Tag** mapping for `Vegetable`.
4. Create another category:
   - **Name**: Carrots
   - **Carton Weight**: 3
   - **Mapping**: Add a **Keyword** mapping for `Carrot`.

## 3. Generate Mock Orders
1. Go to the **Settings** page in the app.
2. Scroll to the "Testing & Utilities" section.
3. Click **Populate 2 Mock Orders**.
   - This script will automatically find your imported products and create two sample orders from "today" (last 24 hours).
   - Order 1: 12 Tomatoes + 5 Green Tomatoes.
   - Order 2: 8 Carrots.

## 4. Verify Calculations
1. On the **Settings** page, click **Send Test Report Now**.
2. Check your configured messaging app (or the server logs if using the Dummy provider).
3. **Expected Result**:
   - **Tomatoes**: (12 + 5) = 17 units. 17 / 5 = 3.4 => **4 cartons**.
   - **Carrots**: 8 units. 8 / 3 = 2.6 => **3 cartons**.

## 5. Verify Schedule
1. In **Settings**, set the "Report Time" to 2 minutes from now.
2. Ensure your "Timezone" is correct (e.g., `UTC` or `Asia/Kolkata`).
3. Wait for the scheduled time and confirm the report arrives automatically.
