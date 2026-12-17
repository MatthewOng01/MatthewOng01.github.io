# Calculators

Open `index.html` locally, or copy the whole `calculators/` folder into your GitHub Pages publishing directory. If you put it next to your portfolio’s homepage, bookmark `/calculators/`. Nothing needs to be added to the portfolio navigation. All links and assets are relative; direct opening also works without a build or server.

**Unlisted is not private.** If you're using a public GitHub Pages site, anyone who knows or discovers the URL can open it. To keep it only for yourself, open the files locally or use access-controlled hosting. The tools calculate in your browser and do not transmit or store your entries. The optional Google Fonts load independently and fall back to local fonts offline.

## Add another calculator
1. Create a sibling folder with its own `index.html`. Copy a tool page for the header, layout and accessibility conventions.
2. Link it from the hub’s `index.html`. Use relative links back to `../index.html` and to shared assets in `../assets/`.
3. Keep common formulas in `assets/finance.js` and formatting, numeric input validation, and form events in `assets/ui.js`. Use a page script for its own logic rather than copying the common math or changing another tool.
4. Keep portfolio design tokens in `assets/styles.css` and library/tool styles in `assets/tools.css`. The former is an unchanged copy of the supplied portfolio stylesheet.

Included: Loan Sizing, Maximum Loan Size, Refinance Calculator, Development Feasibility, and Levered vs. Unlevered Returns. Example numbers are illustrative, not lender terms.
