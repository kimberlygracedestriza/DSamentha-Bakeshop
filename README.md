# DSamentha-Bakeshop
Bakery and Ice cream Shop landing page for Holidays

A one-page Christmas & New Year landing page for D' Samentha Bakeshop's holiday cakes (Dark Choco and Salted Caramel in Solo, Petite and Grande sizes), with a pickup-only order form.

## Files

| File | What it is |
| --- | --- |
| `index.html` + `script.js` | **Step 1, order details:** hero, flavors, sizes & prices, gifting, how to order, the order form, pickup location |
| `checkout.html` + `checkout.js` | **Step 2, payment:** GCash, QR code or cash on pickup, plus the order summary. Saves the order to Google Sheets |
| `thank-you.html` + `thank-you.js` | **Step 3, confirmation:** order number, order and pickup details, next steps |
| `config.js` | **Settings shared by all pages:** Google Sheet URL, GCash number and name, QR image, shop details |
| `styles.css` | All styles. Brand colors live in the `:root` variables at the top |
| `google-apps-script/Code.gs` | The Google Apps Script that saves each order as a row in the owner's Google Sheet |
| `images/` | Logo, mascot, product photos, storefront, payment QR, favicon and social share image |

## How ordering works

1. The customer fills in the order form and clicks **Continue to payment**. Nothing is saved yet; the order is carried to the next page in the browser tab.
2. On **checkout.html** they choose **GCash**, **QR code** or **Cash on pickup**. For GCash and QR code they pay first, then upload a screenshot of their receipt (required) and can add the reference number (optional). **Confirm order** saves the order to the Google Sheet.
3. **thank-you.html** shows their order number and details, with an option to save or print the page.

No build step: open `index.html` in a browser, or host the folder as-is (GitHub Pages, Netlify, cPanel, WordPress custom page).

## Before going live

- **Connect the order form** to Google Sheets (below).
- **Set your payment details** in `config.js`: replace `[GCASH NUMBER]` and `[GCASH ACCOUNT NAME]`, and replace `images/payment-qr.png` with your GCash or InstaPay QR code (a square PNG, same file name).
- **Prices** are set in three places: the size cards in `index.html`, the `data-price` attributes on the form's size options, and `PRICES` in `google-apps-script/Code.gs` (the sheet uses this one for the saved total).

## Publish on GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.

## Connect the order form to Google Sheets

Every order placed on the website becomes a new row in a Google Sheet the owner can open on their phone or computer. Columns:

Order ID · Date Received · **Source** (always "Website" for these orders) · Customer Name · Mobile Number · Email Address · Flavor · Size · Quantity · Unit Price · Total · **Payment Method** · **Payment Reference** · **Payment Proof** · Occasion · Pickup Date · Pickup Time · Gift Tag Message · Status

The **Source** column lets the owner keep walk-in, Messenger or phone orders in the same sheet and tell them apart: type "Walk-in", "Messenger" or "Phone" when adding those by hand. **Status** is a dropdown for tracking each order. GCash and QR code orders arrive as **Payment to verify**: open the **Payment Proof** link to see the customer's screenshot, check it against your GCash or bank app, then set it to **Paid**. Cash orders arrive as **Pay at pickup**. Other options: Confirmed, Ready, Picked up, Cancelled.

1. **Create the sheet.** Signed in to the bakeshop's Google account, create a new Google Sheet, e.g. "D' Samentha Holiday Orders".
2. **Add the script.** In the sheet, open **Extensions → Apps Script**. Delete the sample code, paste in everything from `google-apps-script/Code.gs`, and click **Save**.
3. **Deploy it.** Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**. Set:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy**, then **Authorize access** and allow the permissions (Google may show "Google hasn't verified this app": click **Advanced → Go to (project name)**. It's your own script).
4. **Copy the Web app URL.** It looks like `https://script.google.com/macros/s/AKfy…/exec`.
5. **Paste it into the website.** In `config.js`, put the URL on the line at the top:
   ```js
   const ORDER_SHEET_URL = 'https://script.google.com/macros/s/AKfy…/exec';
   ```
   Commit and publish the site.
6. **Set up the columns.** In the Apps Script editor, pick **setupSheet** in the function dropdown next to **Run**, then click **Run**. The **Orders** tab appears with all the column headers.
7. **Test.** Place an order on the live site and go through checkout. An **Orders** tab appears in the sheet with the headers and your test row. Delete the test row afterwards.

**Payment screenshots** are saved in a Google Drive folder called **D' Samentha Payment Proofs** (created on the first upload), named by order ID. They stay private to the bakeshop's Google account; the sheet links to each one. When you deploy, Google asks for Drive permission as well as Sheets; allow both.

**Notes**
- The script re-checks the flavor and size and recalculates the price itself, so a total can't be tampered with from the browser.
- **Email alerts (optional):** in `Code.gs`, uncomment the `MailApp.sendEmail` lines and put in the owner's email address. After any change to the script, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same.
- **Phone alerts:** install the Google Sheets app and turn on notifications under **Tools → Notification settings** in the sheet (on a computer) to get notified when rows are added.
- **Updating the script:** whenever `Code.gs` changes, paste the new version into the Apps Script editor, save, run **setupSheet** once to add any new columns, then **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. Saving alone doesn't update the live form. The URL stays the same. If the sheet was made with an older version of the script, any new columns (Email Address, Payment Method, Payment Reference, Payment Proof) are added in the right place on the next order.
- If `ORDER_SHEET_URL` is left empty, the form still works for testing but orders are not saved.
