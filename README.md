# Hundred Eyes website

A static multi-page website with interactive 3D scenes. Open `index.html` in a browser to view it. Links between pages are relative, so the folder works locally and on any static host (Netlify, Vercel, GitHub Pages, or shared hosting).

## Structure

```
index.html                         Home
solutions/                         All solutions
  rural-agri-research/             Rural and Agri Research
  csr-development/                 CSR and Development
  carbon-mrv/                      Carbon and Regenerative MRV
  data-methods/                    Data and Methods
platform/                          The Verification Engine
products/                          Panel, Seal, Ledger, Index (in development)
vision/                            Vision, mission, beliefs, roadmap, values
company/                           About the company
  field-network/                   Join the field network (interviewer applications)
insights/                          Articles (empty until the first piece is published)
contact/                           Request a proposal
legal/privacy/, legal/terms/       Legal pages
assets/css/base.css                Tokens, type, layout, header, footer
assets/css/components.css          Buttons, cards, accordions, forms, calls to action
assets/css/pages.css               Page-specific layouts and infographics
assets/js/site.js                  Menu, Solutions dropdown, forms
assets/js/scenes/eyes.js           Home hero: a hundred 3D eyes (drag to rotate)
assets/js/scenes/engine.js         Verification Engine simulation (home and platform)
assets/js/scenes/terrain.js        Explorable 3D farmland (home)
assets/img/brand/                  Logos (dark and light), mark, favicons
assets/img/illustrations/          Isometric illustrations, PNG and WebP
assets/img/icons/                  Line icons
assets/img/social/                 Social sharing image, 1200 x 630
```

The 3D scenes use three.js r128 from cdnjs, and fonts load from Google Fonts (Bodoni Moda and Instrument Sans).

## Before you publish

| Item | Where |
|---|---|
| `[DOMAIN]` your website address, used in canonical and social links | every page head |
| `[FORM_ENDPOINT]` the form service that receives enquiries, for example a Formspree endpoint | `assets/js/site.js` |
| `[EFFECTIVE DATE]` and the data retention period `[number]` | `legal/privacy/`, `legal/terms/` |
| `[Pune]` courts named in the terms | `legal/terms/` |
| Contact email: currently patilaaryan333@gmail.com, replace with an address on your own domain | footer of every page, `contact/`, `assets/js/site.js` |

Have both legal pages reviewed by a lawyer before launch. Until the form endpoint is set, the forms tell visitors they are not connected yet and show the email address instead.

## Notes

- The Verification Engine and the field are labelled on the page as a simulation and an illustration. They show how the method works, not client data.
- All 3D scenes pause when off screen and show a still frame to visitors who prefer reduced motion.
