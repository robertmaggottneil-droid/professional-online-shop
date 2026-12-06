# NovaTech

A responsive electronics storefront concept built with plain HTML, CSS, and JavaScript.

## GitHub Pages preview

GitHub Pages serves static files and cannot run `api/pudo.php`. The PUDO locker search and live prices are unavailable on that deployment. The PHP file is public source code there; never put credentials or pickup address details in it.

## Deploy on Truehost cPanel

1. In cPanel, open **File Manager** and choose the domain's document root (usually `public_html`).
2. Upload the repository contents to that directory, keeping `assets/` and `api/` as subdirectories.
3. Enable PHP with cURL on the hosting account and visit the site over HTTPS.

## Connect live PUDO prices

1. Create an API access key in your Courier Guy/PUDO account portal.
2. Set these **server-side environment variables** in your hosting control panel. Never commit real values to GitHub:
   - `PUDO_API_KEY`: your API access token.
   - `PUDO_COLLECTION_ADDRESS_JSON`: the shop's pickup address as one JSON object. Include `type`, `street_address`, `local_area`, `city`, `code`, `zone`, `country`, `lat`, and `lng`. Use the shop's real pickup address and coordinates.
3. Serve the site through the PHP host over HTTPS. Opening `index.html` directly from your computer will not run the PUDO connector.
4. At checkout, search a town or suburb, select a locker, then choose a parcel size and the live price returned by PUDO.

The locker search loads PUDO's locker list. Rates need the server API key and the shop pickup address. The connector keeps the API key out of browser code. Confirm the API endpoints, locker and rate response formats, and parcel sizing with PUDO before relying on live quotes. The F06, A9 earbuds and T900 watch are priced in ZAR; other demo products are priced in USD. Cart subtotals are shown separately per currency, and PUDO rates are shown separately in ZAR.

## Storefront demo limits

Product data and product prices are sample content, and cart state lasts only for the current page visit. The checkout stores the selected PUDO locker and rate as a local draft, but does not create an order or take payment. Inventory, customer accounts, payment processing, and newsletter delivery are not connected. Connect a commerce and payment backend before taking real orders.
