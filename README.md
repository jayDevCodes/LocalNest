# LocalNest — Good things, made nearby

LocalNest is a local-maker discovery and shopping prototype inspired by the supplied two-phone marketplace design. It gives independent makers a simple place to showcase handmade products and helps shoppers discover good things nearby.

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Node.js
- Express.js

No React, frontend framework, build tool or database is required.

## Features

- Two-device inspired experience: onboarding screen and local marketplace.
- Handmade product catalogue with maker and location details.
- Search products by name, category, maker or location.
- Category filters for accessories, homeware, decor and stationery.
- Product detail quick view.
- Save and unsave favourite products.
- Shopping bag with quantity controls and subtotal calculation.
- Local market event card and RSVP form.
- Responsive mobile and desktop layouts.
- Express JSON API for products, favourites, shopping bag and market RSVPs.

## Run locally

Requires Node.js 18 or newer.

```bash
git clone https://github.com/jayDevCodes/LocalNest.git
cd LocalNest
npm install
npm start
```

Open **http://localhost:3000**.

Development mode with automatic server restart:

```bash
npm run dev
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API health check |
| GET | `/api/products` | List/search/filter/sort products |
| GET | `/api/products/:id` | One product detail |
| GET | `/api/event` | Local market event information |
| GET | `/api/favorites` | Current demo favourites |
| POST | `/api/favorites/:productId` | Save or remove a favourite |
| GET | `/api/cart` | Shopping bag and subtotal |
| POST | `/api/cart` | Add a product to the bag |
| PATCH | `/api/cart/:productId` | Update item quantity |
| DELETE | `/api/cart/:productId` | Remove an item |
| POST | `/api/event-bookings` | Validate and record a market RSVP |

### Example: add an item to the bag

```json
{
  "productId": "silk-scarf",
  "quantity": 1
}
```

### Example: save a favourite

```json
{
  "saved": true
}
```

## Project structure

```
.
├── package.json
├── server.js
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .gitignore
└── README.md
```

## Demo limitations

Product, maker and event details are sample content. Shopping bag and RSVP data are stored in Express server memory and reset when the server restarts. Favourites are also mirrored in the browser's localStorage. No real order is placed, no payment is processed and no actual event ticket is issued. Production use would require a database, maker accounts, inventory sync, order management, secure authentication, payment integration and verified event details.

## License

No license has been specified yet.
