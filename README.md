# Stichting Gouden Ster – website

De website van [stichtinggoudenster.nl](https://www.stichtinggoudenster.nl): een statische site (gewone HTML, geen build-stap), gehost op Netlify. Elke wijziging op `main` staat binnen een minuut online.

## Pagina's

| Adres | Bestand |
|---|---|
| `/` | `index.html` |
| `/moedbox/` | `moedbox/index.html` |
| `/over-ons/` | `over-ons/index.html` |
| `/impact/` | `impact/index.html` |
| `/samenwerken/` | `samenwerken/index.html` |
| `/vrijwilliger-worden/` | `vrijwilliger-worden/index.html` |
| `/doneren/` | `doneren/index.html` |
| `/privacyverklaring/`, `/donatievoorwaarden/`, `/klachtenprocedure/` | juridische pagina's |
| alle andere adressen | `404.html` |

## Gedeelde bestanden

- `assets/site.css` – alle opmaak (kleuren staan bovenaan als variabelen)
- `assets/site.js` – de bewegende gouden ster, het menu, de doneerkaart (met de Tikkie-links), de Moedbox-tabbladen en tellers
- `img/` – logo, ster en icoontjes
- `fonts/` – Fraunces en Montserrat, zelf gehost (geen verbinding met Google)

De header en footer staan in elk HTML-bestand. Pas je het menu aan, doe dat dan in alle pagina's.

## Netlify-bestanden

- `_headers` – beveiligingsheaders en caching
- `_redirects` – oude Google Sites-adressen sturen door naar de nieuwe pagina's
- `robots.txt`, `sitemap.xml` – voor zoekmachines

## Impact bijwerken

Op `impact/index.html` staan bij "Gerealiseerd" vier vakjes met "Volgt binnenkort". Vervang die door echte cijfers zodra ze bekend zijn, bijvoorbeeld:
`<b data-count="40">40</b>` in plaats van `<b class="pending">Volgt binnenkort</b>`. Publiceer alleen resultaten die aantoonbaar zijn.

## Betaallinks

De Tikkie-links staan in `assets/site.js` (doneerkaart), `moedbox/index.html` (complete Moedbox) en `doneren/index.html` (QR-code en eigen bedrag). Verander ze alleen in overleg met het bestuur.
