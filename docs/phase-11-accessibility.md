# Accessibility review

The site has semantic page landmarks, visible focus styles, reduced-motion
support, labelled mobile menus, and direct-contact feedback. Phase 11 adds a
shared skip link and focusable main landmarks, corrects the recruiter
navigation's current-page state, and darkens the primary blue action colour
for white-text contrast. Developer capability labels have also been
lightened.

The baseline Lighthouse mobile accessibility medians were 100 on `/`, 96 on
`/developer` and 96 on `/recruiter`. Automated contrast findings were observed
on the latter two routes; after changes, all three medians were 100, with no
contrast findings in the first measured run. In Chromium, 12 routes were
checked at widths 320, 375, 390, 768, 1024, 1440 and 1920 pixels without
detected horizontal document overflow. A keyboard smoke test verified the
homepage skip link and mobile menu Escape/focus restoration; a narrow contact
check found both direct-contact controls reachable.

Automated testing cannot establish WCAG 2.2 AA
conformance; keyboard, screen-reader, zoom, focus management, touch-target,
cross-browser and all-page contrast review remain required before claiming
conformance. Check the floating launcher for overlap at narrow widths and
high zoom.

## Phase 11.10 checks

Chromium at 320px showed no horizontal document overflow on the 12 public
routes or the custom 404. Keyboard smoke checks covered the homepage skip link
and focus return after Escape from the mobile menu and assistant. The homepage
remained usable with reduced motion emulated. On the mobile contact page,
email and copy controls did not overlap the floating launcher when scrolled
into view; all five enquiry subjects and copy feedback were checked using a
mock clipboard. Native clipboard permissions could not be granted by the
browser harness.

Firefox produced a visually inspected headless homepage screenshot at
1280x800. This is a rendering smoke test, not Firefox interaction coverage.
WebKit, screen readers, actual browser zoom, all-page contrast and complete
keyboard journeys remain untested. The three Lighthouse accessibility medians
were 100, but these results do not establish WCAG conformance.
