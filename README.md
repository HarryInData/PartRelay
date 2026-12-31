# PartRelay

Junction 2027 Round 1 prototype for the factory spare-parts challenge. Built with AI assistance. [Live prototype](https://harryindata.github.io/PartRelay/).

## Run
Open index.html directly, or serve this folder with `python3 -m http.server 8760 --bind 127.0.0.1`, then visit http://127.0.0.1:8760. No API keys, backend, or dependencies. Static host: publish the folder containing index.html.

## Demo
1. From Hingna search 6205-2RS, quantity 2. Two fresh exact matches are ranked by estimated pickup time.
2. Set quantity to 5. Hingna drops out; the Butibori listing remains.
3. Restore quantity 2 and draft a pickup request. Reload to verify that the draft persists locally.
4. Search UNKNOWN-X. The app refuses to recommend substitutes.
5. Search 6205-ZZ. Its different suffix is treated as a different part.

## Submission explanation
PartRelay helps a maintenance team find the exact industrial spare it needs without calling suppliers one by one. It filters a demo catalogue by full part code, requested quantity, and stock freshness, then ranks available listings by estimated travel plus preparation time. If no eligible exact match exists, it says so instead of suggesting an unverified replacement. A technician can save a pickup-request draft locally. The current prototype uses fictional stock, supplier names and travel estimates. It does not reserve inventory or contact suppliers. A real pilot would require supplier-confirmed inventory and pickup-time data.

## 40-second demo script
“A line goes down in Hingna and we need two 6205-2RS bearings. PartRelay finds exact, fresh stock and puts the fastest pickup first. When I raise the quantity to five, the first supplier disappears because it cannot fulfill the order. I can draft a pickup request without contacting anyone. If I search an unknown code, the tool refuses to guess a substitute. This demo uses simulated stock and travel times.”

This is a demonstration, not a real supplier inventory or ordering service.

## Local draft storage
Pickup-request drafts are stored in this browser on this device; they are not synchronized, submitted to suppliers, or used to reserve stock. The app accepts only draft records with a non-empty ID and message, ignores malformed or duplicate records when loading, and keeps at most 100 drafts. Saving a new draft beyond that limit drops the oldest entry. Removing a draft updates local storage; clearing this site's browser storage also removes the saved drafts.
