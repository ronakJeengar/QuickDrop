# QuickDrop — 10-Minute Quick Commerce App

**QuickDrop** is a complete React Native quick-commerce mobile application (inspired by Blinkit, Swiggy Instamart, Zepto, and Zomato) built on the **QuickDrop** orange-yellow-white design system. It currently runs on **typed static mock data** with a clean service boundary so a real backend can be integrated without rewriting UI or state logic.

> **For future sessions / AI prompts:** Reading this `README.md` gives you the full design system, folder architecture, state contracts, coding conventions, backend integration seams, and verification workflow needed to extend or wire the app immediately.

---

## 1. Tech Stack & Native Configuration

- **Framework:** React Native `0.88.1`, React `19.3.0`, TypeScript `6.0.3`
- **Safe Area:** `react-native-safe-area-context` (`^5.5.2`)
- **Vector Graphics & Custom SVGs:** `react-native-svg` (`^15.16.1`) + `react-native-svg-transformer` (`metro.config.js`, `src/types/svg.d.ts`, `__mocks__/svgMock.js`) for direct `.svg` asset imports and theme-aware TSX vector icons/illustrations.
- **UI Primitives:** Pure React Native (`View`, `Text`, `ScrollView`, `Pressable`, `Modal`, `Switch`, `TextInput`, `Animated`, `Image`) + custom `react-native-svg` components — zero third-party icon/UI font linking dependencies.
- **Native Identifiers:**
  - `app.json` -> `name: "DemoApp"`, `displayName: "QuickDrop"` (matches `MainActivity.kt` and `SceneDelegate.swift` `AppRegistry` registration).
  - Android package / `applicationId`: `com.demoapp` (`QuickDrop` display name in `strings.xml`).
  - iOS display name: `QuickDrop` (`Info.plist`).
- **TypeScript Config (`tsconfig.json`):** Extends `@react-native/typescript-config` with `"types": ["jest", "node"]` so `require(...)` for image assets and timer globals typecheck cleanly.

---

## 2. Design System (`src/theme/colors.ts`)

Always pass `theme: ThemePalette` (`FOOD_APP_THEME`) rather than hardcoding brand colors in components.

### Color Palette (`FOOD_APP_THEME`)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `heroOrange` | `#FE600D` | Top hero headers, splash background, wallet balance card |
| `brandOrange` | `#FC4C02` | Primary CTAs, `ADD` / stepper pills, active borders, route line, floating cart bar |
| `brandOrangeDark` | `#D93D00` | Selected chip text, active secondary labels |
| `brandDeep` | `#1C1917` | Dark promo/reward banners, GPS badge pill, toast banner |
| `badgeYellowBg` | `#FDE047` | Hero `10 MINS` ETA pill, `BESTSELLER` / `% OFF` tags, `PIN`, `PASS ACTIVE` |
| `badgeYellowText` | `#422006` | High-contrast brown text inside yellow badges |
| `screenBg` | `#FFFFFF` | Main sheet surfaces, cards, modals |
| `surfaceAlt` | `#F8F7F5` | Subtle off-white product image tiles & secondary screen backdrops |
| `inputBg` | `#FFFFFF` | Form inputs |
| `inputBorder` | `#DCD9D3` | Grouped input borders (`1px`) |
| `textPrimary` | `#18181B` | Headings, product titles, prices |
| `textSecondary` | `#635E59` | Subtitles, descriptions, unselected chip labels |
| `textMuted` | `#A19C96` | Placeholders, strikethrough MRPs, timestamps |
| `divider` | `#EAE7E2` | `1px` row separators and subtle card borders |
| `accentSoft` | `#FFF5EE` | Soft orange highlights, live rider banners, selected payment rows |
| `accentBorder` | `#FCD5BC` | Border for `accentSoft` banners |
| `chipBg` | `#F7F5F2` | Default filter/hub/instruction chips |
| `chipSelectedBg` | `#FFF1E8` | Selected chip & active bottom-tab icon capsule |
| `chipBorder` | `#E6E2DC` | Unselected chip border |
| `success` / `successSoft` | `#15803D` / `#DCFCE7` | Savings banners, free delivery unlocked, credit amounts |
| `error` / `errorSoft` | `#DC2626` / `#FEF2F2` | Validation errors, out-of-stock text, cancel buttons |
| `vegGreen` / `nonVegRed` | `#16A34A` / `#DC2626` | Dietary indicator square + dot |
| `ratingGold` | `#EAB308` | Star ratings |
| `overlayBackdrop` | `rgba(24, 24, 27, 0.52)` | Modal dimmers |

### Visual & Layout Patterns
1. **Hero + Overlapping Rounded Sheet:** Screens with top branding (`HomeScreen`, `AccountScreen`) use a `#FE600D` hero with subtle translucent glow circles (`rgba(255,255,255,0.1)`), followed by a white/off-white sheet (`borderTopLeftRadius: 24`, `borderTopRightRadius: 24`, `marginTop: -18`).
2. **Grouped Native Detail Boxes:** Forms, menus, and bill summaries (`AddressModal`, `AuthModal`, `CartScreen`, `AccountScreen`) use `borderRadius: 14`, `borderWidth: 1`, `overflow: 'hidden'`, `1px` `divider` lines, and uppercase micro-labels (`10.5px`, `fontWeight: '700'`, `letterSpacing: 0.7`).
3. **Typography Scale:**
   - Hero/Modal Titles: `18–24px`, `fontWeight: '800'`, `letterSpacing: -0.3` to `-0.6`
   - Section Headers: `17.5px`, `fontWeight: '800'`
   - Body / Inputs: `13–15px`, `fontWeight: '500'`–`'700'`
   - Micro Badges / Labels: `9–11px`, `fontWeight: '800'`, uppercase with `0.4`–`0.7` tracking
4. **Blinkit-Style Product Cards (`ProductCard.tsx`):**
   - Rounded `16px` card with subtle elevation (`elevation: 2`).
   - Top-left yellow promo/discount badge, top-right circular wishlist button (`♡`/`♥`), bottom-left dietary square dot, and **anchored bottom-right overlapping `ADD` / `− qty +` / `Notify Me` button** on the image tile.
5. **Bottom Tab + Floating Cart Bar:**
   - `FloatingCartBar` sits immediately above `BottomTabBar` whenever `totals.itemCount > 0`.
   - `BottomTabBar` uses a soft `#FFF1E8` pill capsule behind the active tab icon.

---

## 3. Project Structure

```text
QuickDrop/
├── App.tsx                          # Root shell: SafeAreaProvider, AppStoreProvider, 4-tab view + modals + Toast + Splash
├── metro.config.js                  # Metro config with react-native-svg-transformer for *.svg imports
├── jest.config.js                   # Jest preset + *.svg moduleNameMapper
├── __mocks__/
│   └── svgMock.js                   # Jest mock component for imported *.svg assets
├── __tests__/
│   ├── App.test.tsx                 # End-to-end Jest + ReactTestRenderer test suite (9 scenarios)
│   └── commerceEngine.test.ts       # Unit tests for pricing, coupons, stock caps & catalog engine
└── src/
    ├── assets/
    │   ├── app-icon.png
    │   ├── brand-mark.png
    │   └── svg/                     # Custom QuickDrop vector SVG assets
    │       ├── delivery-scooter-hero.svg
    │       ├── empty-orders-box.svg
    │       ├── mystery-reward-box.svg
    │       ├── quickdrop-app-icon.svg
    │       └── quickdrop-logo.svg
    ├── theme/
    │   └── colors.ts                # ThemePalette & FOOD_APP_THEME
    ├── types/
    │   ├── commerce.ts              # All TypeScript domain interfaces & union types
    │   └── svg.d.ts                 # TypeScript module declaration for *.svg imports
    ├── data/
    │   └── mockCatalog.ts           # Static catalog (12 categories, 39 products), combos, coupons, 3 free gift tiers, hubs
    ├── services/
    │   └── quickDropApi.ts          # Backend integration boundary + pure pricing, stock-cap, coupon & sorting helpers
    ├── store/
    │   └── AppStore.tsx             # Global React Context state & actions (useAppStore)
    ├── components/
    │   ├── svg/                     # Custom QuickDrop SVG icon, illustration & product art library
    │   │   ├── ProductSvgArt.tsx    # Bespoke SVG artwork for all 27 catalog products
    │   │   ├── QuickDropIcons.tsx   # Unified vector icon set (tabs, actions, badges, telemetry)
    │   │   └── QuickDropIllustrations.tsx # Brand mark, categories, stores, combos, banners, empty states & map canvas
    │   ├── AddressModal.tsx         # Saved addresses + grouped new address form with LAUNCH_HUBS chips
    │   ├── AuthModal.tsx            # +91 phone formatting & 4-digit OTP demo profile/login modal
    │   ├── BottomTabBar.tsx         # 4-tab navigation bar (Home, Categories, Orders, Account)
    │   ├── CouponModal.tsx          # Promo code validation & selectable offers list
    │   ├── FavoritesModal.tsx       # Saved wishlist items modal
    │   ├── FloatingCartBar.tsx      # Sticky orange cart bar with emoji stack & savings
    │   ├── InvoiceModal.tsx         # GSTIN/HSN tax invoice & gift note modal
    │   ├── LiveDeliveryMap.tsx      # Animated GPS route canvas with pulsing scooter pin & telemetry
    │   ├── PassModal.tsx            # QuickDrop Pass subscription toggle (₹49/mo -> ₹99 free delivery)
    │   ├── ProductCard.tsx          # Reusable 2-col / rail product card
    │   ├── ProductDetailModal.tsx   # Variant switcher, highlights, daily subscribe, & "Pairs Well With"
    │   ├── RewardsModal.tsx         # Daily Mystery Box Spin/Scratch reward modal
    │   ├── ShoppingListsModal.tsx   # Pre-built baskets & "Save Current Cart as List"
    │   ├── SplashOverlay.tsx        # Animated QuickDrop brand splash overlay
    │   ├── SubscriptionsModal.tsx   # Manage daily 7 AM subscriptions (Pause/Resume/Cancel)
    │   ├── SupportModal.tsx         # 24x7 issue ticket creator & FAQs
    │   ├── ToastBanner.tsx          # Global floating confirmation toast
    │   └── WalletModal.tsx          # QuickDrop Cash balance, quick top-up, & passbook ledger
    └── screens/
        ├── HomeScreen.tsx           # Hero, shortcuts, promo carousel, categories, combos, flash deals, quick picks, recently viewed
        ├── CategoriesScreen.tsx     # Left category rail + right sub-category/filter/sort 2-column grid
        ├── SearchScreen.tsx         # Full-screen search modal with recent/trending chips & sort pills
        ├── CartScreen.tsx           # Free delivery + 2-tier gift bar, Save for Later, slots, eco-bag, QuickCoins, gift note, split CTA
        ├── OrdersScreen.tsx         # Live order telemetry strip, expandable items, cancel, reorder, & tax invoice
        ├── OrderTrackingScreen.tsx  # LiveDeliveryMap, auto-track simulation, rider chat, call, mid-order instructions, tips, 5-star rating
        └── AccountScreen.tsx        # Profile, Wallet/Orders/QuickCoins stats, Refer & Earn, settings, & notification switches
```

---

## 4. Coding Patterns & Rules (Keep Zero Warnings / Zero Errors)

1. **No Inline Styles (`react-native/no-inline-styles`):**
   - ESLint enforces zero inline style objects for static properties. Put static styles in `StyleSheet.create(...)` and only use array syntax with theme tokens (`[styles.label, isActive ? styles.labelActive : styles.labelInactive, { color: theme.brandOrange }]`).
2. **Safe Timers for Jest (`unref()`):**
   - Any `setTimeout` or `setInterval` in components/store (`SplashOverlay`, `HomeScreen` flash timer, `OrderTrackingScreen` countdown/auto-sim, `AppStore` toast) MUST call `.unref()` when available so Jest exits cleanly without hanging handles:
     ```ts
     if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
       (timer as { unref: () => void }).unref();
     }
     ```
3. **Single Source of State (`useAppStore()`):**
   - All screen/modal visibility, cart math, order mutations, and user rewards live in `src/store/AppStore.tsx`. Do not duplicate pricing math inside UI components; keep calculations in `computeCartTotals` inside `src/services/quickDropApi.ts`.
4. **Testability (`testID` Conventions):**
   - Preserve existing `testID` props when editing UI (`home-screen`, `floating-cart-bar`, `cart-screen`, `place-order-btn`, `order-tracking-screen`, `live-delivery-map`, `add-btn-${product.id}`, `fav-btn-${product.id}`, `tab-${tab.id}`, etc.) and add `testID` to any new interactive trigger.

---

## 5. Backend Integration Guide (`src/services/quickDropApi.ts`)

When the QuickDrop backend is ready:

1. **Update `API_CONFIG`** in `src/services/quickDropApi.ts` (`baseUrl` + `mode: 'backend_api'`, plus auth token injection).
2. **Swap Static Service Methods:**
   - `catalogService.getHomeFeed()` -> `GET /v1/catalog/home`
   - `catalogService.searchProducts(q, categoryId)` -> `GET /v1/catalog/search`
   - `couponService.listCoupons()` / `validateCoupon(...)` -> `GET /v1/coupons` & `POST /v1/coupons/validate`
   - `addressService.listAddresses()` -> `GET /v1/addresses`, `POST /v1/addresses`
   - `orderService.listOrders()` / `buildOrderFromCart(...)` -> `GET /v1/orders`, `POST /v1/orders`, `POST /v1/orders/:id/cancel`, `POST /v1/orders/:id/rate`
   - `authService.getSession()` -> `POST /v1/auth/otp/send`, `POST /v1/auth/otp/verify`, `GET /v1/me`
3. **Live Rider Telemetry & Chat:**
   - Replace `STAGE_TELEMETRY` / `advanceOrderStage` / `sendRiderMessage` local reducers in `AppStore.tsx` with WebSocket / SSE subscriptions updating `stage`, `riderDistanceKm`, `riderCheckpoint`, `etaMins`, and `riderMessages`.
4. **Hydration in `AppStoreProvider`:**
   - Add `useEffect` loaders calling the async `quickDropApi` services on mount (with loading/error states) while keeping the existing synchronous UI contracts intact.

---

## 6. Commands & Verification Workflow

Run all checks after any edit:

```bash
npm run typecheck   # tsc --noEmit (must report 0 errors)
npm run lint        # eslint . (must report 0 errors and 0 warnings)
npm test            # jest (all E2E + commerce engine unit test suites in __tests__/)
```

Run on device / emulator:

```bash
npm start           # Metro bundler on port 8081
npm run android     # Build & launch Android app (com.demoapp/.MainActivity)
npm run ios         # Build & launch iOS Simulator app
```

> **Android tip:** If Metro is already running in a separate terminal, run `npx react-native run-android --no-packager` and ensure `adb reverse tcp:8081 tcp:8081` is active.

### Running via Android Studio (Play ▶ Button)

1. **Open the `android/` folder** (not the root `QuickDrop/` folder):
   - In Android Studio: **File → Open** → select `<path-to-QuickDrop>/android`.
   - **macOS `PATH` tip:** Since `node` is installed at `/opt/homebrew/bin/node` and Gradle autolinking invokes `node` during sync, launching Android Studio from Terminal avoids `"node: No such file or directory"` errors:
     ```bash
     open -a "Android Studio" ./android
     ```
2. **Start Metro Bundler** (Android Studio's Play button only builds/installs the APK and does not start Metro):
   ```bash
   cd <path-to-QuickDrop>
   npm start
   ```
3. **Sync & Click Play (`▶`):**
   - Wait for **Gradle Sync** to complete.
   - Select run configuration **`app`** and your target emulator/device (e.g., `Pixel_6_Pro`).
   - Click the green **Play (`▶`)** button (`Run 'app'`).
4. **If you see *"Unable to load script"* on launch:**
   ```bash
   adb reverse tcp:8081 tcp:8081
   ```
   Then reload the app from the emulator/Dev Menu (`R` twice).
