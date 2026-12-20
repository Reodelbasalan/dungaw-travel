# Dungaw

Demo website for a fictional Philippine travel and tour agency. Plain HTML, CSS and JavaScript, no build step.
The agency, tours, prices and contact details are samples. The places, photos and travel facts are real.

## Edit

| What | Where |
| --- | --- |
| Tours: price, days, itinerary, inclusions, months, fees | `tours.js` |
| The five views in the big window, and photo credits | `photos.js` |
| Headings, questions, booking steps | `index.html` |
| Colors and fonts | top of `style.css` |
| Extra cost of the nicer room | `ROOM_PER_NIGHT` in `app.js` |

Each tour needs three photos in `images/`: `w-<id>.webp` (600 x 640, the cabin window), `h-<id>.webp` (1000 x 680, the top of the details) and `p-<name>.webp` (720 x 480, for a day in the plan).

## Receive inquiries

The form is in demo mode: it checks the answers but sends nothing. To turn it on, paste a form service address (Formspree or your own API) in `FORM_ENDPOINT` at the top of `app.js`. Also change the sample email in `index.html`, the "Demo form" line and the demo notices.

## Files

- `window.js` the live cabin window in the hero (WebGL). Without WebGL the still photo stays.
- `motion.js` everything that moves on scroll and touch. Skipped when the visitor asks for reduced motion.
- `app.js` filters, tour details, months, estimate and form.

## Before a real launch

Confirm fees, permits, flight airports and seasons again. They were checked on December 20, 2026.

## Licences

Photos: Unsplash and Pexels, credited at the bottom of the page. Fonts: Saira Extra Condensed, Sofia Sans, and the peso signs from Big Shoulders Display and Hanken Grotesk, all under the SIL Open Font License (texts in `fonts/`).
