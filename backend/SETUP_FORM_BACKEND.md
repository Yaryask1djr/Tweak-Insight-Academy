# Tweak Insights Academy — Google Sheets Form Backend Setup

Follow these steps once to connect all 3 website forms (**Course Registration**, **Partnerships**, and **Contact Us**) to a live Google Sheet:

1. **Create a Google Sheet**
   - Go to [Google Sheets](https://sheets.google.com) while signed into your TIA Google account (`abdulmuminaboki54@gmail.com`) and create a blank spreadsheet named **`TIA Website Submissions`**.

2. **Open Apps Script**
   - In the spreadsheet menu, click **Extensions → Apps Script**.
   - Delete any starter code inside `Code.gs`, copy the entire contents of `backend/google-apps-script.gs`, and paste it in.
   - Press **Save** (Ctrl + S).

3. **Deploy as a Web App**
   - Click **Deploy → New deployment**.
   - Click the gear icon next to *Select type* and choose **Web app**.
   - Set:
     - **Description:** `TIA Form Backend v1`
     - **Execute as:** `Me`
     - **Who has access:** `Anyone`
   - Click **Deploy**, authorize permissions when prompted, and copy the **Web app URL** (it ends with `/exec`).

4. **Connect the Website**
   - Open `js/data.js`.
   - Paste your copied URL into `TIA_CONFIG.formEndpoint`:
     ```js
     formEndpoint: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
     ```
   - Save `js/data.js`. Every submission will now automatically create/append to the **Registrations**, **Partnerships**, and **Inquiries** tabs in your Google Sheet!

5. **Customize Automated Welcome Email & Cohort Dates**
   - When deploying, Google will prompt you to authorize both **Google Sheets** and **Send email (`MailApp`)** permissions so TIA can automatically send branded Navy & Gold welcome emails to learners and instant alerts to `abdulmuminaboki54@gmail.com`.
   - To update cohort schedule text or toggle alerts, edit `TIA_EMAIL_CONFIG` at the top of `backend/google-apps-script.gs` (`nextCohortLabel`, `sendStudentWelcome`, `sendAdminAlert`) and re-deploy (`Deploy → Manage deployments → Edit → New version`).
