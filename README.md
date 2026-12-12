# DSamentha-Bakeshop
Bakery and Ice cream Shop landing page for Holidays

A one-page Christmas & New Year landing page for D' Samentha Bakeshop's holiday cakes (Dark Choco and Salted Caramel in Solo, Petite and Grande sizes), with a pickup-only order form.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page: hero, flavors, sizes & prices, gifting, how to order, order form, pickup location, footer |
| `styles.css` | All styles. Brand colors live in the `:root` variables at the top |
| `script.js` | Order form: flavor/size/quantity selection, live total, validation (PH mobile number, weekday pickup), thank-you message |
| `images/` | Logo, mascot, product photos, storefront, favicon and social share image |

No build step: open `index.html` in a browser, or host the folder as-is (GitHub Pages, Netlify, cPanel, WordPress custom page).

## Before going live

- **Connect the order form.** It currently validates and shows a thank-you message, but doesn't send the order anywhere. In `script.js`, replace the `TODO` (where `order` is logged) with a call to your form service, e.g. Formspree, Google Apps Script → Google Sheet, Make/Zapier webhook, or a CRM form.
- **Fill in placeholders** in `index.html`:
  - `[DATE]` (x2): Christmas and New Year order cutoffs
  - `[FACEBOOK LINK]`: the bakeshop's Facebook page
- **Prices** are set in two places: the size cards in `index.html` and the `data-price` attributes on the size options in the form.

## Publish on GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
