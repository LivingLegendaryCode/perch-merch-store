# Perch Merch Store

A fishing gear storefront portfolio project by Jarrell Warren, based on an earlier full-stack store project. Includes a product catalog, category filtering, shopping cart, checkout total preview, and an optional Express/Sequelize/MySQL backend.

## Run the local demo

Requires Node.js 20 or newer.

```sh
npm install
npm start
```

Open http://127.0.0.1:4000. **No database, account, or payment details are required in default demo mode.** The catalog contains five fictional product listings. Cart contents stay in the browser; the checkout preview calculates prices using the server catalog. The preview does not save an order, reserve stock, send email, or take payment. Shipping and tax values are illustrative demo constants.

## What works in demo mode

- Product catalog and category API
- Storefront search/filter and cart interface
- Checkout quote API with quantity checks and server-calculated prices
- Local images and a non-destructive startup

The sign-in, admin/inventory, customer, and order-management pages from the original project remain as development source. Those actions are disabled in demo mode. They are not represented as completed production workflows.

## Optional MySQL development mode

1. Create a **new empty database** named `perch_merch_demo` and a dedicated MySQL user with schema-creation and CRUD permissions on that database.
2. Copy `.env.example` to `.env` in the project root.
3. Set `STORE_MODE=mysql`, your database connection values, and a random `JWT_SECRET` of at least 32 characters.
4. Set `SEED_DEMO=true` on the first run if you want sample categories/products. Set your own `ADMIN_PASSWORD` to create the sample administrator. Set `SEED_DEMO=false` after initialization.
5. Run `npm start`.

Use a fresh database: the current schema is not a migration of older store databases. Startup uses `sequelize.sync()` without force or alter, so it creates missing tables without requesting a destructive reset. Seeding skips an already populated category table. The MySQL backend has **not** been integration-tested in this preparation environment. Review remaining order/stock-reservation, account, and admin UI integration before relying on those features. Real checkout is intentionally replaced with the same demo quote in both modes.

## Layout

- `frontend/`: storefront, original admin pages, CSS, JavaScript, and images
- `backend/server.js`: demo server and optional MySQL startup
- `backend/demo.js`: fictional catalog and checkout quote rules
- `backend/models/`, `controllers/`, `routes/`: original MySQL architecture with targeted repairs
- `test/`: automated local-demo checks

## Validation

```sh
npm test
```

Checks cover quote arithmetic, invalid quantities, catalog and image endpoints, checkout preview, and rejection of real orders in default demo mode. Visual browser testing and live MySQL integration remain unverified.

## Cleanup from the uploaded project

- Removed bundled TLS keys, certificates, local environment files, logs, and duplicate backend images
- Consolidated dependency installation at the repository root and corrected the startup path
- Removed forced database synchronization and automatic browser launching
- Corrected authentication middleware chaining and missing model imports
- Replaced real-looking payment forms with a no-payment checkout preview
- Added same-origin API paths, sample images, and visible demo labels
- Reduced the oversized hero image

Original product imagery is retained from the supplied project; its license/provenance was not supplied. Verify image rights before using the project commercially. This repository is an educational portfolio adaptation prepared with AI assistance.

## Limits

Local educational demo only; the server binds to loopback. Do not expose this development server as a real store or use real customer/payment data. This is not a production security or dependency audit. The demo is intentionally read-only apart from cart data in the browser and quote calculations.
