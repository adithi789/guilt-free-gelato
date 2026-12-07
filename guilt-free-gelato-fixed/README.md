# Guilt Free Gelato (fixed version)

The Figma Make site with a working bag, a cup builder, live opening hours, a contact form and accessibility fixes.
Built with React, TypeScript and Vite.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:8443.

## What's new

| Feature | Where in the code |
|---|---|
| **Working bag**: side drawer with quantities, remove, total in ₹, checkout for pickup. Saved in localStorage, so it survives a refresh | `src/components/BagDrawer.tsx`, `src/lib/bag.ts` |
| **Build your cup**: pick size, then 1–3 flavours (limit depends on size), premium flavour +₹25, waffle cone +₹25, live total | `src/components/CupBuilder.tsx` |
| **Affogato and soda float**: choose the gelato flavour before adding | `SpecialFlavourPicker` in `src/App.tsx` |
| **Open now / Closed badge** that updates every minute, and an hours table with today highlighted | `src/lib/hours.ts` |
| **Allergen info** on each flavour and a Nut-free / Coffee-free filter | `flavorFilters` in `src/data.ts` |
| **Visit section**: address, phone, email, Instagram, embedded map, working directions link | `visit-details` in `src/App.tsx` |
| **Contact form** with validation (event date appears for catering requests) | `src/components/ContactForm.tsx` |
| **Header** stays at the top while scrolling and gets a solid background | `.site-header.is-scrolled` in `src/index.css` |
| **Scrolling ticker banner**, hamburger turns into an X, Escape closes menus | `src/index.css`, `src/App.tsx` |
| **Accessibility**: no text smaller than 10px (most is 12px or more), gold text darkened to pass contrast, focus outlines, pop-ups built on the native `<dialog>` element | `src/index.css` |
| **Page title** now says "Guilt Free Gelato" instead of "Figma Make App" | `.figma/make/site.json` |

## Before you submit: replace the placeholders

Search the project for `TODO`. The main ones:

1. **Shop details and hours**: `SHOP` and `HOURS` at the top of `src/data.ts`
2. **Allergens**: the `contains` list for each flavour in `src/data.ts`
3. **Hero stats**: Figma Make invented "100% natural" and "50% less sugar". They're replaced with facts from your menu; add them back only if the shop confirms them (`src/App.tsx`)
4. **Founders quote**: "Mia & Theo" were made up, so the quote is now credited to the team (`src/App.tsx`)
5. **Photos**: the images in `public/` are AI-generated. Swap in real photos of the shop

All menu items and prices live in `src/data.ts`, so you only need to change them in one place.

## Notes

- Checkout creates a pickup summary to show at the counter. Nothing is sent to the shop, since there's no ordering system.
- The contact form shows a thank-you message but doesn't send anywhere. Connect a service like Formspree to make it real.
