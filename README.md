# Hack Bogie

Next.js App Router site for the proposed Tumakuru–Talaguppa round trip on 12–13 March 2027. The homepage, application, participant area and organiser area live at /, /register, /dashboard and /admin.

## Run locally

Use Node 24 and npm with the included lockfile. From this directory run

```sh
npm ci
npm run dev -- --port 3017
```

Open http://localhost:3017. No API key is required for the local demonstration. With either Supabase value missing the browser uses localStorage. Everyone on that browser can inspect the demo admin view and sample confirmed team. Enter fictitious data only. Demo presentations are stored locally in IndexedDB and are accessible to anyone using this browser profile. Clear site data to reset the demo. No real email, payment, ticket or application is issued.

## Explore the ride

Choose **Start the ride** for a roughly 43-second automatic camera tour. Use the bottom rail to pause, jump to a scene, step forward or back, or hide the text. The left and right arrow keys step through scenes. Escape brings back the interface. Scrolling interrupts autoplay. Move the pointer to look around. The navigation and scene buttons open details in a side panel. The hero and route use original artwork and an artistic viaduct sequence, with no geographic or operational claims about the line.

Run `node scripts/ride.mjs` on a WebGL-enabled desktop in demo mode to check automatic playback, pause, resume and arrival at registration. It saves full-screen frames for visual review. Lightweight background files in public are WebP exports of those views with the transport controls cropped out.

## Project guide

- src/lib/event.ts contains proposed dates, timings, stops, prizes, prize categories, case summaries, FAQ and sponsorship contact. The fee is informational. The selection cap is also enforced in SQL. Change both together.
- src/app/page.tsx handles section navigation, Lenis, ScrollTrigger, the route diagram and the Zustand progress subscription. Phones and devices reporting four or fewer logical processors use a lighter 3D scene. Reduced motion, unavailable WebGL2, context loss lasting over five seconds and the Skip 3D control use the station poster and lightweight still frames. Registration has no canvas dependency.
- src/components/World.tsx builds the train, tracks, station, lighting, panorama and camera path. Geometry batches use instancing. The landing scene follows a moving locomotive from the viaduct to the platform. The station image covers loading. Reduced motion and WebGL fallback use stills captured from the engine and coach models. The rural panorama is also generated. Neither image verifies a physical location. The coach directory selects sections, zooms the scene and opens the relevant detail panel. It does not depict assigned event coaches.
- public/logos contains the original RezonX, SSSE and InUnity images extracted from page 1 of the proposal in that order. Fonts are local Fontsource packages. The source PDF stays outside public assets.
- src/lib/application.ts holds client validation and demo fixtures. Portal handles authentication. Team renders applications and creates the event PDF on demand. The event pass does not confer a railway reservation.
- scripts contains the local policy tests, browser flows and screenshot capture. Screenshots are sample data only.

## Supabase setup

1. Create a dedicated project. Run supabase/migrations/001_event.sql, supabase/migrations/002_reservation.sql and supabase/migrations/003_waiting_list.sql once in its SQL editor or apply it with your migration tooling. It creates the application, score and content tables, role check, update guard, private submissions bucket and policies. It expects Supabase Auth and Storage schemas.
2. Copy .env.example to .env.local. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the project URL and client publishable or anon key. Set NEXT_PUBLIC_SITE_URL to the public HTTPS origin. Never put a service credential in public variables. Restart and rebuild after changes.
3. Enable email magic links. Configure SMTP, sender identity, rate limits, site URL and redirect allowlist for /register, /dashboard and /admin on the intended origins. Sign in from the same browser. Each authenticated leader account owns one team.
4. Have the project administrator grant organiser access only to a verified account. Replace the UUID in this SQL and run it as a privileged database operator. Sign out and back in to refresh the token.

```sql
update auth.users
set raw_app_meta_data=coalesce(raw_app_meta_data,'{}'::jsonb)||'{"role":"admin"}'::jsonb
where id='REPLACE-WITH-VERIFIED-USER-UUID'::uuid;
```

5. Test with two standard accounts and an organiser before collecting personal data. Confirm cross-team isolation, signed downloads, edit locking, selection capacity, role revocation and consent handling. Set retention and file scanning policies. Old versions of replaced presentations need a storage cleanup policy. The presentation is required. Uploads are private PPT, PPTX or PDF files up to 10 MiB. Apply only outstanding migrations in sequence. Migration 003 moves existing Application Submitted records to Waitlisted.
6. The public content row is created on first publication. The public site uses bundled defaults until then. In /admin edit the JSON lists for cases, schedule and sponsors. Keep all case keys, including empty strings. Each schedule row is a two-string array. Sponsor entries use name and an HTTPS logo URL. Only publish approved entries. Never put confidential drafts in this row. Announcements, results, mentor and judge names are plain text. Refresh open participant pages after publication.

## Operations

Apply with a team name, 3–4 names and unique email addresses, either a listed case or an original problem under Open innovation, and a slide deck. A prototype HTTPS link is optional. College breakdowns only cover older records that include a college. New applications start on the waiting list. Participants can edit at this stage. In /admin, open the team, inspect the files under Idea and materials, optionally enter a coach, then press Confirm team seats. The dashboard refreshes on focus and every 30 seconds while visible in hosted mode. Other review statuses are available in Selection. Use Payment Pending only if applicable. Verify fees outside this system and record the outcome manually. There is no payment processor. Only an organiser should mark the team Confirmed. Confirmed teams can generate their event pass in the dashboard. Upload a camera photo or image of its QR in /admin to record attendance. Verify identity separately. QR verification uses the current loaded list, so reload after changes or before using another check-in device. Avoid simultaneous check-in desks without a transactional check-in service.

The admin panel saves three private scores, shows the weighted result on save, and releases feedback and HTTPS certificate links when saved. Challenge bonuses and tie decisions are manual. Use access-controlled certificate links. CSV exports contain personal data and should be kept private. The organiser interface currently uses a JSON editor for structured public information. It does not upload sponsor logos or automatically issue certificates.

## Content requiring approval

The ten-page Hack-Bogie-Proposal.pdf provides the timeline, participants, track topics, 16 case titles, evaluation rules and organiser identities. The full text of all 16 cases from pages 3–10 of Hack-Bogie-Problem-Statements.pdf is in src/lib/briefs.json. The scenes in src/app/problems/models.ts and their annotations are illustrative. Keep their IDs in sync with any edits in the content editor. Registration follows the event team's revised presentation and original-problem requirements. Keep unpublished cases out of the public list. The user brief supplies the proposed ₹60,000 split and ₹1,000 fee. Confirm those, the sponsor contact and partner permissions before launch.

Reconfirm train timings and intermediate stops. The diagram is schematic. Boarding at 23:20 to arrival at 14:45 spans 15 h 25 min including 4 h 30 min on the ground. The proposal also describes a train-only clock and roughly 15 hours. Confirm the ground-time rule and whether the 23:20 boarding or 23:35 departure starts judging. The schedule follows page 5. The 08:00 quest and 08:45 mentoring are at Talaguppa. Confirm the optional Jog Falls visit, the 15:30 results venue, railway approvals, privacy notice, insurance, safety plan and institutional permissions. The proposed application window is editorial information. Restrict inserts to the approved window in the database before opening a live deployment.

## Verification and deployment

```sh
npm test
npm run build
npm run start -- --port 3017
```

With a clean local demo running and Google Chrome installed, run npm run test:browser in another terminal. Set the URL environment variable to override the default localhost port. The scripts use Playwright with a fresh browser context. apply.mjs checks registration, document handling, editing, waiting list and confirmation. flow.mjs checks sample QR upload, PDF generation and skipping 3D. Run node scripts/scenes.mjs to test all models and regenerate the WebP thumbnails. Restart the production server after generating new assets. check.mjs captures 1440×900 and 390×844 views, including reduced motion, and exercises coach navigation and missing WebGL. The SQL tests run in temporary PGlite with local Auth and Storage stand-ins. They do not exercise email delivery, hosted Supabase or its HTTP APIs.

Deploy to a Next.js-compatible Node host with the public variables set at build time. Use HTTPS. Confirm that the demo warning is absent, verify preview metadata, repeat the account and file tests on staging and benchmark actual mobile devices before announcing the site. Chrome viewport captures do not establish real-device frame rates. The PDF uses built-in Latin fonts. Verify participant name rendering for other scripts before issuing passes.


## Sleeper coach and mobile checks

The interior follows the [72-berth ICF layout](https://app.railtc.in/seat-info/sleeper-coach-layout). Each of nine bays has two facing stacks of three berths plus a longitudinal side lower and side upper. Selected middle berths fold up into seat backs. The model is an interpretation, separate from official railway reservations. The real service and coach allocation require confirmation.

Run `node scripts/cabin.mjs` with the app running on port 3017 and WebGL2 available in Chrome. The script checks the intermediate scroll position, seating views and mobile drawer at 390 × 844 with touch emulation and a 1900 × 907 desktop viewport. It captures clean WebP frames for the aisle, main bay and side berths in screenshots. After inspecting them, copy the three files ending in -still.webp to public without the -still suffix for lightweight displays.

## Departure intro

The opening scene uses inline SVG, CSS and a ticket button. Progress counts two essential assets equally, the station image and the display font. The ticket works during loading or once ready. Skip intro, Escape and scrolling bypass the sequence. Reduced motion opens the platform as soon as the assets settle. Use About the hackathon → Replay intro to see the scene again.

Run `node scripts/departure.mjs` against the production server using the URL environment variable. The test delays the station image and covers desktop, touch, reduced motion, ticket interaction, replay and dismissal.

## On-board workshop and case stories

The Problems chapter has an Inside the hackathon shortcut. The central view is at 48.9% of the scroll journey. Four builders and two window passengers occupy each bay. Each of the nine bays keeps its own occupants throughout the ride. The walking and waiting groups in src/components/platformCrowd.ts use the same instancing helper as the cabin. The animated people and hardware are in src/components/workshop.ts. Run node scripts/workshop.mjs on the local production build to verify the views, then use screenshots/builders.webp as public/bay.webp when the fallback image needs updating.

src/lib/definitions.ts supplies the three story beats and six clauses for each published ID. They are edited alongside the scene code. The dramatisations and proposed targets are illustrative, with the original brief available separately. The custom registration form stores its six parts in order in the existing custom field. Older free-text statements appear in the goal field when editing and need the other five fields completed. No new migration is required for these changes.

## Story audio

Each case plays three English MP3 clips from public/narration. Playback advances on the audio ended event and preserves the current position on pause. The speaker beside Play story controls narration independently of the ambient train sound. If a clip fails, the captions continue on a timer. No voice service is required in production. The track field in saved registrations is populated from the selected case for award reporting.

The voice is synthesised locally with Kokoro af_heart. To rebuild after copy changes, install kokoro-onnx and lameenc into .voice-temp using pip. From the thewh1teagle/kokoro-onnx model-files-v1.0 release, save kokoro-v1.0.int8.onnx as .voice-temp/m.onnx and voices-v1.0.bin as .voice-temp/v.bin. Run python scripts/narrate.py --replace from the project root with a Node version supporting TypeScript stripping. Only the MP3 files are served. Use node scripts/narration.mjs to check audio decoding, pause, mute, resume, scene transitions and navigation. Run node scripts/firstlight.mjs to capture the train on desktop and mobile.

## Locomotive
The original electric locomotive in src/components/electricCab.ts draws on the WAP-7 cab layout. The number, branded board and livery are illustrative. They do not identify an assigned train. The visual reference for the cab is https://indiarailinfo.com/loco/CNB-WAP-7-37097/20100. The model uses generated textures, with no reference photography bundled. Run node scripts/engine.mjs with Chrome to check the landing and bridge views. Set RENDER_STILLS=1 to refresh the four exterior fallback assets from the running 3D scene.

Run `node scripts/platform.mjs` to review the approach, boarding and reverse scroll. Run `node scripts/mobile-webkit.mjs` with Playwright WebKit installed to check rendering at four logical cores, forward and reverse scrolling, and context recovery when the loss extension is available. This uses an emulated iPhone viewport. Set the ANDROID environment variable to 1 for the Pixel 5 viewport in Chrome. Both runs check canvas density and horizontal overflow across the route. Verify real frame pacing and thermal performance on a phone.

## Registration sheet

The registration tab is a private organiser copy of hosted applications. Supabase still handles sign-in, uploads, the waiting list and confirmations. Demo records never leave the browser.

1. Configure the hosted Supabase project as described above. Enable the Google Sheets API in a Google Cloud project and use a dedicated service account.
2. Share just the registration workbook with the service account as Editor. Keep general access restricted. The workbook ID is in .env.example.
3. Set GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_PRIVATE_KEY as server environment variables. Store the PEM in deployment secrets. Literal backslash-n line breaks are supported. Redeploy after configuring the site.
4. In the organiser control room, use **Sync all to Google Sheets** to backfill existing teams, retry interrupted writes or reconcile status changes. Check the reported count against the Applications list.

Keep the Registrations tab and the A–S columns in their original order. Each application uses its numeric ID plus one as its row. Use filter views instead of reordering, inserting or deleting rows. The initial grid accommodates IDs through 20000. Extend the grid at the bottom before reaching that number. Empty rows can occur when the database skips a sequence number.

The POST endpoint accepts a Supabase bearer token and an optional application ID. It reads only rows allowed by database policies. Only organisers can run a full sync. The Google Sheets API receives raw text. No QR tokens, signed download URLs, or file contents are exported. Open decks in the organiser dashboard. A failed sheet update does not cancel a saved application.

Run `node scripts/sheet-row.mjs` for row mapping. With the production server running, `node scripts/gallery.mjs` checks 48 illustrations, scene controls and Apply navigation. `node scripts/apply-timing.mjs` measures the time from clicking Apply to the team field appearing. The images under public/field are AI-generated illustrations of the briefs, not photographs of reported incidents.
