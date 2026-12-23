@AGENTS.md

# Alacena

Mobile-first grocery delivery, UI copy in Spanish. Three portals: customer `src/app/(shop)`, store `src/app/admin`, driver `src/app/driver`.

Where these rules disagree with a skill or with the generated block in `.claude/CLAUDE.md`, these rules win.

## Design system

- Meta **Astryx** (`@astryxdesign/core`) is the primary component library. Check docs before writing a custom primitive: `npm run astryx -- component <Name>` (`component --list` for all).
- Pre-built CSS plus theme provider. No StyleX build plugin, Babel or PostCSS setup.
- Brand tokens are CSS custom properties in `src/app/globals.css`. No literal colors in components. Override with `className` and Tailwind; don't wrap or fork components.
- Layout may use semantic HTML with Tailwind: the Astryx "no div" and "start from a template" rules do not apply to this bespoke mobile design.
- Palette (fire red, indigo bloom, vivid royal, electric sapphire, sky aqua): `brand` royal 700 (structure, hero, footer, active nav) with white text; `cta` fire red `#C8102E` (actions, prices) with white text. Red on royal barely separates, so on `brand` surfaces buttons are `sun` aqua with `ink` text (`cta-on-brand` for Astryx buttons). `sun` and `bright` are aqua, for dark surfaces only, never text on light. The home header is `brand`, the same as the footer. Lavender page, `sand` (royal 100) tiles, white search bar, `cta-soft` badges, `quiet` indigo 800 for secondary text. The bag logo and store name are red (`text-logo`), a brighter red on dark surfaces, where the bag itself is white (app icons: white bag on royal); Text needs 4.5:1.
- Custom on purpose: `components/ui/sheet.tsx` (Motion bottom sheet) and `components/ui/tabs.tsx` (shared-element indicator). Reuse them.

## Visual direction

- `/awwwards` for typography, spacing, layout rhythm, contrast and polish; **Hallmark** for hierarchy and brand quality. Name Hallmark explicitly before using it on existing screens.
- Where `/awwwards` suggests GSAP, Lenis, custom cursors or WebGL, don't: this is a utility app and motion is Motion only.
- Do **not** use UI Promax (`ui-ux-pro-max`) rules, and no generic boilerplate UI.

## Motion and interaction

- **Motion** (`motion/react`, client components) plus Emil Kowalski's skills in `.claude/skills`: `/emil-design-eng`, `/animate`, `/gestures`, `/mobile-native`, `/review-animations` (the last one only runs when the user invokes it).
- Animate only `transform` and `opacity`. Springs or ease-out for entrances, snappy feedback, `prefers-reduced-motion` honored.
- Prioritize category chips, the sticky cart bar, bottom sheets for product detail and modifiers, and a crisp checkout.

## Layout

- One fluid markup for every width; never separate mobile and desktop trees for data. Page content uses `container` from `components/shop/screen.tsx`. No phone-frame wrappers.
- Storefront screens wrap in `Shell`: bottom nav below `md`, lavender top bar (royal blue on home, like the footer) with cart button from `md`. `Sheet` is a bottom sheet on phones and a right drawer from `md`.
- Home category circles straddle the lower edge of the `brand` home header, half on each side, at every width.
- Home, top to bottom: categories, store intro hero, Populares row, offer box, second row, footer (rows scroll horizontally; filtering shows a grid).
- Product grids: 2 columns, 3 at `md`, 4 at `lg`, 5 at `xl`.

## Store, access and catalog

- Public storefront: no login wall to browse or buy, no personal greeting when signed out. Brand comes from `lib/store-config.ts` (and the admin override `storeName`); never hardcode it.
- Four roles only: Invitado (retail, no account; personal data is erased on delivery, keep it that way), Mayorista (login, full history), Chofer, and staff (`/admin`). There are no retail accounts.
- Sessions live in `lib/auth-context.tsx`. Gate private screens with `RequireAuth`. Guest orders are tracked at `/pedido/[id]?token=...`.
- Decide unit prices only through `unitPrice` in `lib/pricing.ts` (retail vs. wholesale tiers).
- Every product has a valid EAN-13 (`lib/ean.ts`, sample data uses the `200-299` in-store range) and its photo is `public/products/<ean>.jpg`. Only public-domain, CC0 or owned photos; record the source in `public/products/CREDITS.md`.

## Delivery, payouts and install

- `/admin/inteligencia` (Recharts, `lib/analytics.ts`): one y-axis per chart, values labeled on bars. `lib/demo-history.ts` is sample data; drop it with Firebase.
- Order statuses and allowed moves live only in `lib/pipeline.ts`; change status through `actions.setOrderStatus`. The pick list (`/admin/pedidos/[id]/imprimir`) is outside the panel layout so it prints without chrome.
- Drivers are approved only after identity, licence and insurance are checked in store (`verifiedAt`). No store uniform.
- Currency is UYU; format only through `formatMoney`.
- Each driver has one flat rate, `flatRateUpTo15Km`; no distance brackets or per-order quotes. Drivers see one offer at a time, large and centered (`components/driver/offer.tsx`); the next appears only after rejecting, none while busy. The store confirms. Checkout charges `checkoutFee` (lowest online rate).
- The payout for an order is the rate locked on it (`driverRate`); `lib/payouts.ts` groups unpaid deliveries by driver and day.
- Wholesale pricing is a percentage tier set in `/admin/mayoristas`.
- Both apps are cloud PWAs: say "acceso directo", never "descargar" or app stores. Storefront uses `public/manifest.json`, driver pages `public/driver.webmanifest`.

## Testing

- `npm run test:e2e` checks three widths (390, 768, 1440), guest checkout, redirects, wholesale and the bid flow. Set `PORT` if 3000 is taken.
- Before calling UI work complete, run it and look at `test-results/screens/*.png`. Tests passing does not mean it looks right.

## Data

- `src/lib/types.ts` mirrors Firestore (`products`, `orders`, `drivers`, `delivery_bids`). `src/lib/store.ts` is a localStorage stand-in; replace its actions when Firebase is wired.
- **All auth is demo, client-side only**: passwords are in `lib/mock-data.ts` and anyone can edit localStorage. Add real auth and Firestore security rules before deploying.
