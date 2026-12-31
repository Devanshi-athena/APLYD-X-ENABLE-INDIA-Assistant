# Roadmap

Work in order. Each item is checked off when it is built, tested and pushed.

## Done

- [x] **1. Project setup.** Offline PWA shell, home screen, settings, on-device storage, backup/restore, switch scanning, CI.
- [x] **2. MyVoice.** Picture board, sentence bar (speak, show, undo, clear), urgent shortcuts, core words, "It's not here", large-text fallback, word editor with photo and own voice, edit PIN.
- [x] **3. English only.** Tamil hidden from users until native-speaker content is ready.
- [x] **4. Free hosting.** Auto-deploy every push to GitHub Pages; shareable link and QR code for testers.
- [x] **5. MyDay.**
  - [x] Today view: now / next schedule
  - [x] Step player: one step per screen, picture, text, replayable audio, never auto-advances
  - [x] Done, undo, pause and resume (same step after restart)
  - [x] Skip and "I need help"
  - [x] First–Then board
  - [x] Optional visual timer (never forced)
  - [x] Plan-change card with reason
  - [x] Routine editor (PIN, photos, own voice) with 7 demo routines

- [x] **6. DeviceCare** (manual wheelchair).
  - [x] My devices, add a device, including "My device is not listed"
  - [x] How-to-use guides with a part diagram
  - [x] Daily check, one item per screen: OK / Not OK / Not sure
  - [x] Red flags: danger question and emergency call first, then safety advice
  - [x] Service contacts with "last checked" date, call and share a problem report
  - [x] Care history on the device (view, share, delete); open problems ask "Is it fixed?"
  - [x] Guide version, reviewer and review date shown; expired guides are withheld
- [x] **Production redesign.**
  - [x] Open AAC symbols (Mulberry) in all three modules, plus custom Indian food symbols
  - [x] New design system: icons, cards, bottom tab bar, sheets
  - [x] Onboarding and a Home dashboard (quick talk, today's routine, device status)
  - [x] Larger MyVoice vocabulary with colour-coded word types
  - [x] Symbol picker for words, steps and routines
- [x] **MyVoice simplified (usability review).**
  - [x] 50-word starter vocabulary: 4 quick messages, 12 fixed core words, 6 topics
  - [x] Home screen (core words + all topics visible) and a topic screen, as in the deck flows
  - [x] Larger tiles, "Undo" label, message kept between screens
  - [x] Phone, tablet and laptop layouts (side menu on wide screens); 200% text fits on a phone

## Next

- [ ] **7. Profiles and demo mode.** Switch between demo users; reset restores sample data.
- [ ] **8. Accessibility pass.** Screen-reader labels on every screen, row-column scanning, automated accessibility tests in CI, 200% text and high-contrast check of all screens.
- [ ] **9. Device testing.** Install and offline test on an Android phone; speech starts within 1 second.
- [ ] **10. Presenter kit.** Demo script, tester checklist and usability test-log guide.

## Waiting on inputs

- [ ] Official names and logos.
- [ ] Real service contacts and professionally approved DeviceCare content.

## After funding

- [ ] Tamil content written with native speakers, then switched on; natural pre-generated voice.
- [ ] Android app (Capacitor), sync and backup server, content admin panel.
- [ ] Phone/voice delivery through Enable Vaani.
