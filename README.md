# Quick Bite Restaurant – Interactive Ordering System

Web Technologies – Assignment #4 · Aftab Ahmad (Fa24/BSCS/259), Section I · Submitted to Sir Hammad Shaukat

**Live site:** https://devops-aftab.github.io/WebTech-Assignment-4/

A responsive single-page ordering app built with HTML, CSS and plain JavaScript (no libraries).

- **Part A:** customer name, contact number and order type with validation; Start Order unlocks the menu.
- **Part B:** six menu categories generated from an array of objects, one radio choice per category, 1–10 meals, live subtotal, Place Order and Reset.
- **Part C:** subtotal × meals, 10% discount from Rs. 2,000, 15% from Rs. 4,000, Rs. 200 for Home Delivery; ordering "None" everywhere is blocked.
- **Part D:** order review modal built with JavaScript, with Modify Order and Confirm Order.

## Run

Open `index.html` in a browser. No server is needed.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure: customer form, menu section, modal shell |
| `css/style.css` | Responsive layout and styling |
| `js/menu-data.js` | `MENU` array and `BILL_RULES` object |
| `js/script.js` | Validation, menu rendering, calculations, modal and events |

## Deploy (GitHub Pages)

Push these files to a public repository, then go to Settings → Pages → Branch `main`, folder `/ (root)` → Save.
