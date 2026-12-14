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
