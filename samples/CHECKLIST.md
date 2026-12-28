# Fix list

The 20 findings of the review, in order. A box is ticked only after the result was measured or looked at, on a phone and on a computer.

## Must fix

- [x] **1. All the sites follow one recipe.** The 12 best are rebuilt, each with its own page structure.
  - [x] Seventy-two
  - [x] Verglas
  - [x] PITH
  - [x] wobble
  - [x] relay_
  - [x] Slate
  - [x] Halden
  - [x] hum
  - [x] Fifty-three stops
  - [x] Harrow & Pell
  - [x] Vane
  - [x] Varnish
- [ ] **2. Nobody can hire you from these pages.**
  - [x] What you do, and one contact button at the top and at the bottom of the main page
  - [x] One line at the end of every sample that leads to it
  - [x] The contact can be an email address or a WhatsApp number, and a long name or a price pushes nothing off a phone screen
  - [ ] Your real name, contact and starting price, in `me.json` (then run `./build.sh`)
- [x] **3. 57 samples are too many for one page.** 12 best plus Lumen on the main page, the rest on a second page. Phones play one clip at a time.
- [x] **4. The first screen doesn't say what the business is.** One clear line and one button on every first screen, on phones too.
- [x] **5. The same rooms, on different businesses.** No picture is on two sites, and the shown sites have pictures of the real product and work.
- [x] **6. The headline comes late, and it blinks.** Readable within 2.5 seconds on a slow phone line and after about one second on a computer, and never hidden or covered again.
- [x] **7. Two first pictures are far too heavy.** Slow phone line: the chair shows after 1 second (it was 11), the planet after 3 (it was 14).
- [x] **8. Phones have no menu.** Every site keeps the one link that leads to the action.
- [x] **9. The pages are very long, and they hold you in place.** At most one held scene per page, about half as tall on phones.
- [x] **10. Varnish shows a brown blob on a slow line.** The dirty layer waits for the whole picture.
- [x] **11. Komorebi is too much work for a phone.** Leaves are drawn sharp and blurred once by the browser. First screen settled after 6 seconds (it was more than 15).

## Should fix

- [x] **12. Every business talks the same way.** One voice for each of the 12 best, no jokes from the law firm, the insurer or the therapists, normal email addresses everywhere.
- [x] **13. The buttons lead nowhere.** Every main button leads to a clear last step. Every shop says what delivery and returns cost.
- [x] **14. Things jump while you read.** Every page scores under 0.1, and every picture has a width and a height.
- [x] **15. iPhones lose two effects.** No page draws with a canvas filter, which Safari ignores.
- [x] **16. Half of every screen is empty.** A middle text size, real details in the gaps, and shorter empty stretches on Selene, Manifest, Small Hours and Latten.
- [x] **17. Headlines slide under the menu.** The menu gets a solid ground, or leaves, before anything passes behind it.
- [x] **18. Nothing for Google, nothing to share, no logo.** Description, icon and share picture on every page. Drawn logos for the 12 best.
- [x] **19. No test opens a page.** One test opens every page on a slow line. The code is formatted once.

## Nice to have

- [x] **20. Buttons don't react to the mouse.** One shared rule.
