# Business Requirements Document (BRD): Shopify Order Report & Carton Automation App

## 1. Executive Summary
The purpose of this application is to automate the daily reporting of Shopify orders with a specific focus on carton calculation for bulk items (e.g., vegetables). The app calculates the total quantity/weight of categorized items and determines the number of cartons required, sending a summary report to a designated WhatsApp or Telegram group.

## 2. Project Background & Objectives
Many Shopify merchants, especially those in the fresh produce or bulk goods industry, manually calculate the number of packaging units (cartons) needed for daily fulfillment. This process is time-consuming and prone to human error.
**Objectives:**
- Automate order data extraction from Shopify.
- Provide a flexible categorization system for products and variants.
- Calculate packaging requirements (cartons) based on customizable weights.
- Deliver timely reports via popular messaging platforms (WhatsApp, Telegram).

## 3. Functional Requirements

### 3.1 Category Management (Master Page)
- **Requirement 3.1.1:** Users must be able to create, edit, and delete product categories.
- **Requirement 3.1.2:** Each category must have a "Carton Weight/Capacity" field (numeric).
- **Requirement 3.1.3:** Users must be able to toggle whether a category is included in the daily carton calculation.
- **Requirement 3.1.4:** Categories must support "Mixing" logic (Phase 2) - currently limited to separate calculations per category.

### 3.2 Product Mapping
- **Requirement 3.2.1:** Users can link specific Shopify Products or Variants to a category.
- **Requirement 3.2.2:** Support for **Tag-based matching**: Products with a specific tag are automatically assigned to the category.
- **Requirement 3.2.3:** Support for **Keyword-based matching**: Case-insensitive partial matches on product titles (minimum 3 characters required).

### 3.3 Carton Calculation Logic
- **Requirement 3.3.1:** The app must sum the quantities of all matched items in orders from the previous 24 hours.
- **Requirement 3.3.2:** **Calculation Formula:** `Total Quantity / Carton Weight`.
- **Requirement 3.3.3:** **Rounding:** Calculations must always round **UP** to the nearest whole number (e.g., 2.1 cartons becomes 3).

### 3.4 Messaging & Integration
- **Requirement 3.4.1:** Support for multiple messaging providers via a pluggable architecture.
- **Requirement 3.4.2:** **Providers included:** Telegram, Twilio (WhatsApp), and a Dummy/Log provider.
- **Requirement 3.4.3:** Users must configure destination IDs (WhatsApp Group ID or Telegram Chat ID).

### 3.5 Scheduling & Automation
- **Requirement 3.5.1:** Users can set a specific daily "Report Time" (24h format).
- **Requirement 3.5.2:** Users can specify their "Timezone" to ensure reports are sent at the correct local time.
- **Requirement 3.5.3:** Manual "Send Now" trigger available for immediate verification.

## 4. Non-Functional Requirements

### 4.1 Security & Multi-Tenancy
- **Requirement 4.1.1:** Data Isolation: The app must ensure that each Shopify merchant's data (categories, settings, API keys) is completely isolated and inaccessible to other merchants.
- **Requirement 4.1.2:** Session Management: Use secure, per-shop offline sessions for background tasks (reporting).

### 4.2 Scalability & Reliability
- **Requirement 4.2.1:** The scheduler must handle multiple shops with overlapping report times efficiently.
- **Requirement 4.2.2:** The app should be deployable to standard cloud platforms like Heroku.

## 5. Technical Architecture
- **Frontend:** React with Shopify Polaris and App Bridge 3.x.
- **Backend:** Node.js / Express.
- **Database:** Prisma ORM (SQLite for local, PostgreSQL recommended for production).
- **Scheduling:** `node-cron` with timezone-aware execution.

## 6. User Workflow
1. **App Installation:** Merchant installs the app on their Shopify store.
2. **Setup:** Merchant goes to "Category Master" to define their vegetable types and carton weights.
3. **Configuration:** Merchant goes to "Settings" to input their Telegram Bot Token or Twilio credentials and sets a report time (e.g., 06:00 AM).
4. **Automation:** Every morning at 06:00 AM, the app fetches orders from the last 24 hours, calculates cartons, and sends a formatted message to the merchant's team group.

## 7. Acceptance Criteria
- [ ] Report is sent exactly at the scheduled time in the user's timezone.
- [ ] Carton counts correctly round up (e.g., 10kg tomatoes with 3kg/carton = 4 cartons).
- [ ] New products added to Shopify with a mapped tag/keyword are automatically included in the next report.
- [ ] Multiple merchants can use the app simultaneously without data leakage.
