# DSamentha-Bakeshop
Bakery and Ice cream Shop landing page for Holidays

A one-page Christmas & New Year landing page for D' Samentha Bakeshop's holiday cakes (Dark Choco and Salted Caramel in Solo, Petite and Grande sizes), with a pickup-only order form.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page: hero, flavors, sizes & prices, gifting, how to order, order form, pickup location, footer |
| `styles.css` | All styles. Brand colors live in the `:root` variables at the top |
| `script.js` | Order form: flavor/size/quantity selection, live total, validation (PH mobile number, weekday pickup), sends orders to Google Sheets, thank-you message |
| `google-apps-script/Code.gs` | The Google Apps Script that saves each order as a row in the owner's Google Sheet |
| `images/` | Logo, mascot, product photos, storefront, favicon and social share image |

No build step: open `index.html` in a browser, or host the folder as-is (GitHub Pages, Netlify, cPanel, WordPress custom page).

## Before going live

- **Connect the order form** to Google Sheets (below).
- **Prices** are set in three places: the size cards in `index.html`, the `data-price` attributes on the form's size options, and `PRICES` in `google-apps-script/Code.gs` (the sheet uses this one for the saved total).

## Publish on GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.

## Connect the order form to Google Sheets

Every order placed on the website becomes a new row in a Google Sheet the owner can open on their phone or computer. Columns:

Order ID · Date Received · **Source** (always "Website" for these orders) · Customer Name · Mobile Number · Email Address · Flavor · Size · Quantity · Unit Price · Total · Occasion · Pickup Date · Pickup Time · Gift Tag Message · Status

The **Source** column lets the owner keep walk-in, Messenger or phone orders in the same sheet and tell them apart: type "Walk-in", "Messenger" or "Phone" when adding those by hand. **Status** is a dropdown (New, Confirmed, Paid, Ready, Picked up, Cancelled) for tracking each order.

1. **Create the sheet.** Signed in to the bakeshop's Google account, create a new Google Sheet, e.g. "D' Samentha Holiday Orders".
2. **Add the script.** In the sheet, open **Extensions → Apps Script**. Delete the sample code, paste in everything from `google-apps-script/Code.gs`, and click **Save**.
3. **Deploy it.** Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**. Set:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy**, then **Authorize access** and allow the permissions (Google may show "Google hasn't verified this app": click **Advanced → Go to (project name)**. It's your own script).
4. **Copy the Web app URL.** It looks like `https://script.google.com/macros/s/AKfy…/exec`.
5. **Paste it into the website.** In `script.js`, put the URL on the line at the top:
   ```js
   const ORDER_SHEET_URL = 'https://script.google.com/macros/s/AKfy…/exec';
   ```
   Commit and publish the site.
6. **Test.** Place an order on the live site. An **Orders** tab appears in the sheet with the headers and your test row. Delete the test row afterwards.

**Notes**
- The script re-checks the flavor and size and recalculates the price itself, so a total can't be tampered with from the browser.
- **Email alerts (optional):** in `Code.gs`, uncomment the `MailApp.sendEmail` lines and put in the owner's email address. After any change to the script, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same.
- **Phone alerts:** install the Google Sheets app and turn on notifications under **Tools → Notification settings** in the sheet (on a computer) to get notified when rows are added.
- **Updating the script:** whenever `Code.gs` changes, paste the new version into the Apps Script editor, save, then **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same. If the sheet was made before the Email Address column existed, the script adds that column after Mobile Number on the next order.
- If `ORDER_SHEET_URL` is left empty, the form still works for testing but orders are not saved.
