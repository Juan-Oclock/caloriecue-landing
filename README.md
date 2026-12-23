# CalorieCue Landing Page

Landing page for CalorieCue iOS app, hosted at [caloriecue.app](https://caloriecue.app).

## Pages

- `/` - Homepage
- `/privacy` - Privacy Policy
- `/terms` - Terms of Service
- `/support` - Support & FAQs

## Development

```bash
npm install
npm run dev
```

## Deployment

This site is deployed on Vercel. Push to `main` to auto-deploy.

### GA4 privacy gate

Deployment is blocked until an authorized GA4 editor verifies that **Page
changes based on browser history events** is disabled under Admin → Data streams
→ the CalorieCue web stream → Enhanced measurement → Page views → Advanced
settings. `send_page_view: false` does not disable those history-triggered
Enhanced Measurement events; the application sends its own sanitized virtual
page views instead. See [Google's page-view guidance](https://developers.google.com/analytics/devguides/collection/ga4/views#disable_page_changes_based_on_browser_history_events).

## Tech Stack

- Next.js 15
- React 19
- Tailwind CSS
- TypeScript

### One Juan guide metadata

The production adapter carries a copy of the public guide catalog because the website can challenge automated requests. The build compares the website catalog with the local copy and checks the deployed adapter digest on Vercel production. No article bodies or authorization data appear in the copy.

For an independent change to bundled MDX guides, pause releases in One Juan, run `node --import tsx scripts/onejuan-catalog.ts`, review the generated public metadata and deploy the matching `onejuan-blog` function including `guides.json` just before deploying the site. Check the production catalog and original URL before resuming. If the site deployment fails, restore the adapter catalog for the still-live site. Routine One Juan updates use stored revisions and require no catalog regeneration.
