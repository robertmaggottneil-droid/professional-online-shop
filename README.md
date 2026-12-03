# NovaTech

A responsive electronics storefront concept for laptops, phones, audio and accessories. It is built with plain HTML, CSS, and JavaScript and requires no build step or Node.js runtime.

## Deploy on Truehost cPanel

1. In cPanel, open **File Manager** and choose the domain's document root (usually `public_html`).
2. Upload the contents of this repository's root into that directory, keeping `assets/` as a subdirectory. `index.html`, `app.js`, `styles.css`, `.htaccess`, and `assets/` should sit directly in the document root.
3. Visit the domain over HTTPS. The included `.htaccess` selects `index.html` as the directory page and disables directory listings.

This is a static website: PHP, a database, Node.js, and a build process are not required. If deploying to an addon domain or subdomain, use its document root instead of `public_html`.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server.

## Storefront features

- Responsive electronics catalog with category filters, search, and price sorting
- Shopping cart drawer with quantity controls and subtotal
- Newsletter signup interaction and accessible status feedback
- Mobile navigation, reduced-motion support, and semantic page structure

## Before taking real orders

This is a front-end demo. Product data is sample content, and cart state only lasts for the current page visit. Checkout, payment processing, inventory, customer accounts, and newsletter delivery are not connected. Add a trusted commerce backend and configure real product, policy, and contact details before launch.
