# STRIDE Global Corporation website (build 8)

Open `index.html` in Chrome, Edge or Safari. An internet connection is needed for the fonts (Inter Tight, Inter and IBM Plex Mono from Google Fonts).
For the smoothest preview, run a local server in this folder (`python -m http.server`) and open http://localhost:8000.

## Pages (build 8: 12 pages merged into 4)
- `index.html`: home, with About, founder, values, trade corridors and FAQ
- `divisions.html`: all seven divisions on one page, with a sticky index, capabilities, an explorer per division, questions and trade briefs
- `contact.html`: division desk enquiry form (the enquiry focus list follows the chosen division), direct channels and careers
- `legal.html`: privacy policy, terms of use and trade compliance
- `about.html`, `privacy.html`, `terms.html` and `divisions/*.html` are now tiny redirects to the merged pages so old links keep working. They can be deleted once nothing links to them.
- Copy comes from the client's reference content file (17 Dec 2026)

## Build 10: light palette + vector plane
- Palette: navy ink (#12263F) on warm cloud paper (#F8F4EE), with sky (#DCEBF5), peach (#F6E6D8) and a sunset-orange accent (#D2652B), all taken from the plane film. The former dark sections (hero, page heroes, corridors map, enquiry, footer, mobile menu) are now light coloured surfaces; inside them the ink/paper tokens swap (see the "Build 10" block at the end of site.css).
- Opening film: the plane in `intro-av1.mp4` / `intro.mp4` is tracked frame by frame (TRACK in main.js). About 1.9 s in, a vector line-art plane (PLANE in build.js) is drawn exactly over the filmed one and follows it, the film fades to the hero's sky colour, and the vector plane flies on and out as the hero opens underneath.
- Build 10g: the film-to-vector hand-off is a gradual transformation (morphLayers in main.js): the vector outline traces itself onto the filmed plane, the colour sweeps in nose to tail starting in the film's own tones and settling into the illustration's, and the photo blurs, desaturates and fades underneath.
- Build 10f: on a slow first load the vector plane no longer appears before the film. The intro video starts downloading straight away (inline script after the loader), the wordmark waits on the film's first frame until the film can play, and if it can't play within 6 s the vector plane dissolves in over that still frame instead of being drawn on an empty sky. The page-transition sheet is hidden while the opening film runs.
- Build 10e: the hero's route plane is now the same vector plane (VPLANE in lineart.js). After the film, the big plane flies on and out of the top, and the hero's plane rises in from the bottom edge of the hero, nose up, then curves onto the dotted route (makeHeroPlane in home.js). This replaces the 10d hand-over to a side-view plane.
- Build 10d: the vector plane wears the filmed plane's colours (sunlit gold body, dark wings and engines). After the film, it glides down into the hero, shrinks, turns to the dotted route's heading, banks side-on and hands over to the small hero plane (recoloured to match), which then flies on along the route. See flyOff() in main.js and makeHeroPlane() in home.js.
- Build 10c: the jet is redrawn on the filmed plane's traced outline (two engines, same wing position) in the jet's own style, so it can dissolve in place over the filmed plane with no line drawing. The film then blurs softly and fades to sky.
- Build 10b: the vector plane is now UpFrama's supplied jet SVG (SVG Repo, "jet plane part 3"), restyled with the navy line and site fills, and scaled to the filmed plane's length and wingspan. Check the SVG Repo licence for this file before launch, in case it needs a credit.
- Page transitions no longer use video: a sheet of sky rises with the vector plane climbing to the centre, and the next page opens with the plane already there, flying on as the sky lifts away. `transition*.mp4` and the posters are no longer used.

## Build 9 films (9c)
- Opening (first visit per session, home page): source 1.2 to 5.0 s of the client's clip, chosen so the plane stays fully in frame. Encoded with no filters at the source's own 1080p/24 fps: `intro-av1.mp4` (AV1, about 0.9 MB, used by modern browsers) with `intro.mp4` (H.264, about 2.2 MB) as the fallback. The wordmark and tagline are live text on top. Near the end the sky dusks to the hero's ink colour, and the hero opens out of it with no cut.
- Page transitions: source 3.0 to 4.6 s, `transition-av1.mp4` (about 0.38 MB) with `transition.mp4` as the fallback. Leaving a page: the film fades in, the plane passes, the sky dusks to ink. The next page opens out of the same ink.
- Note: the client's source clip is itself soft (it looks upscaled), so it cannot be made sharper than the original. A sharper or 4K source would give a crisper film.
- If a video cannot play, the site falls back to a short timed intro. Visitors with "reduce motion" get no film.

## Build 7 motion: quiet
- No 3D entrances. Headings slide in sideways line by line, labels sharpen from a soft blur, lists fade up a little
- An open FAQ question fills with ink; a "Partner with us" badge turns slowly where the hero meets About

## Build 3 direction: minimal, modern, editorial
- Flat colour only: ink #0C0F14, paper #F3F1EC, one restrained brass accent #A8823C. No gradients, glows, grain or glass.
- Hairline rules, a 12-column grid, large tight headlines and small mono labels.
- All illustration is single-stroke line art (port cranes, container ship, truck, train, plane, van), drawn in `_source/lineart.js`.
- Removed from build 2: glowing globe, custom cursor, magnetic buttons, film grain, glow badges, pulse rings, cartoon night scenes, the 3D-style logo mark.

## Motion
- Intro loader (first visit per session): the wordmark rises while a hairline counts to 100, then the screen lifts away
- Hero: headline lines rise, the harbour scene draws itself stroke by stroke, then the ship drifts, the truck runs the road and a plane follows the dashed flight path. On scroll the headline lifts away and the scene pushes in
- Statement text lights up word by word as you read; numbers count up
- Division list: rows fill with ink on hover
- "One route, end to end": pinned horizontal scroll through sea, road, rail, air and last mile. Each scene draws itself as it arrives and its vehicle moves with your scroll (the plane takes off)
- Process: the line draws across and a small truck drives along it
- Founder portrait reveals with a wipe and slow parallax
- Map: routes draw out from Pune, small cargo dots travel each corridor, hovering a region highlights its routes
- Marquee speeds up and reverses with scroll direction
- Page changes slide an ink curtain up and away
Motion is turned off automatically for visitors who set "reduce motion".

## Build 4 cinematic layer
- Container doors: scroll opens a pair of corrugated container doors from inside the box, then flies out into a line-drawn container yard with "Open the door to new markets."
- Air or sea: pinned top-down scene. A ship sails up the screen while a plane passes over it, between huge AIR / SEA type and an outlined OR
- How we work: four stage cards stack on top of each other as you scroll, with a progress index
- Founder photo opens from an angled shape to a full frame
- Container stack: three 3D containers hang from a crane hook, swing and turn with scroll, a warm light sweeps across them, with callouts (07 divisions, 04 regions, 01 partner)
- New serif accent font: Instrument Serif (Google Fonts)

## Files
- `assets/css/site.css`: the whole design system
- `assets/js/main.js`: smooth scroll, loader, page transitions, header, menus, reveals, FAQ, form
- `assets/js/home.js`: homepage motion
- Unused since build 3 (safe to delete): `assets/css/style.css`, `assets/css/premium.css`, `assets/js/viz.js`, `assets/js/journey.js`, `_source/scenes.js`, `_source/vehicles.js`

## Editing content
Division copy lives in `assets/js/data.js`. Page markup is generated by `_source/build.js` and `_source/pages/*.js`.
After changing them, run `node _source/build.js` from the folder that contains `_source`. It writes the HTML files.
(By default it writes to the folder above `_source`. Set STRIDE_OUT to write elsewhere.)

## Still to replace before launch
- Logo: the "//" mark is a placeholder until the client sends the vector logo
- Contact: only contact@strideglobal.com and "Pune, Maharashtra, India" are used. Add phone and address once confirmed
- Enquiry form: with no backend it opens the visitor's email app. Add a form service URL in `data-endpoint` on the form to send directly
- Executive line / WhatsApp number and registered office address are still to come
- Trade registrations (IEC, APEDA, FSSAI, ISO) are listed in the reference only as slots; add them to legal.html#compliance once confirmed
- Careers roles are the sample openings from the reference content; confirm before launch
- Trade briefs show summaries only; the full briefs and downloadable kits (corporate profile, export catalogue, training syllabus) are not written yet
- Privacy/Terms text is a draft for client review

## Build 11: Port to port as one journey
- The route section (home, "(03) One route, end to end") is now one long scene (src/journey.js, 12000 x 700 units) that follows a single STRIDE container: truck from the factory, crane onto the train, across the river bridge, crane onto the ship, past the lighthouse, crane onto an airport dolly, up the aircraft's rear ramp, take-off, landing, out through the nose onto the loader, into the depot, a parcel into the van, through town to the door (porch light on, "Delivered").
- Scroll-scrubbed timeline in home.js route(): a state object drives every vehicle, crane trolley, cable, wheel and the camera, which keeps the cargo centred. Captions switch with the leg; handover tags appear at each crane.
- Adaptive sizing: fit() sizes the scene to the space under the caption, capped so the whole aircraft fits the screen width (phones and portrait tablets).

## Build 12: gradients
- One gradient idea across the site: the opening film's sky warming toward its plane's gold.
- Hero: a moving colour field (main.js injects `.grad` blobs; CSS drifts them slowly), which leans toward the pointer and warms as you scroll (heroScroll in home.js). "One standard." has a navy-to-orange text gradient.
- Inner page heroes, Reach and Enquire get quieter versions of the field. Other sections get still, soft washes, and each starts on the colour the one above ends on. Fields fade out before each section's lower edge, so there are no seams.
- Buttons and progress bars use the same colours.
- Build 12b: gradients made stronger and deeper (vivid blue #4E97D1, cobalt #2F6FB3, amber #EE9A35, coral #E2582E); hero and page-hero copy darkened to #22374F for contrast.
- Build 12c: darker again. Hero and page headers open on a deep blue-to-amber dusk (#0F2E55 → #1D4E86 → amber) with light type; the header is light while over it. Section washes one step deeper.

## Build 13: fit every screen
- Audited all 4 pages at 360x740, 390x844, 768x1024, 1024x768, 1280x600, 1366x657, 1536x730, 1920x969 and 2560x1300: no sideways overflow, nothing cut off.
- Full-screen headlines (hero, container doors, Port to port captions) are capped by screen height as well as width, so they fit short laptops (Windows 125-150 % scaling) and landscape tablets.
- Above 2000 px wide, fixed text, buttons, header and spacing scale with the screen width (same proportions as at 1920), so big and 4K monitors don't show small text in empty space.
- Port to port scene sizes itself in JS (build 11).

## Build 14: title card
- New typeface: Archivo (variable width, Google Fonts) for the opening wordmark and the hero headline. STRIDE is set extra-wide, like aircraft livery; the line around it is narrow.
- The wordmark is an SVG masked by the plane's silhouette, which follows the filmed plane every frame (filmPose), so the plane flies in front of the letters. The letters rise, then stride apart to the full screen width. "Seven sectors." sits above-left and "One standard." below-right. On portrait screens the word splits into STR / IDE around the plane. Code: titleCard() in main.js.
- Build 14b: Archivo is self-hosted (assets/fonts/archivo-var-latin.woff2, SIL OFL) and preloaded; title card parts stay hidden until placed, so nothing flashes or swaps font. The plane cut-out follows each painted film frame (requestVideoFrameCallback). At the hand-off the film slows so the plane stays in frame; the vector plane then glides to the middle, banks left and right, and sweeps off up and right as the hero opens. On phones the word sits below the plane.
- Build 14c: smoother, one plane. The film's blur is gone, because a full-screen video blur was the main cause of dropped frames. A sky-coloured wash fades over the film instead, and the hero's colour field is paused during the opening. With the CPU slowed 4x, long frames fell from about 21 to about 9. The vector plane banks, then flies one curve onto the hero's route and becomes the route plane (heroPlane.dock / pose / takeover in home.js), so two planes are never on screen together.

## Build 15
- New detailed vector plane (src/vplane.js, shared by the hero route plane and the page transitions): belly fairing, landing gear, flap tracks, slats, ailerons, shaped nacelles with intakes, winglets, nav lights, beacons. Drawn on the filmed 737's outline.
- The opening plane is two pre-rendered pictures (assets/img/plane-film.webp in the film's tones, plane-flat.webp in flat colours). The transformation is an opacity fade plus a nose-to-tail mask sweep; no per-frame SVG redraws.
- Lag fixes: the plane is placed with a direct transform each frame (no innerWidth reads, no GSAP parsing); the Port to port loops only run while that section is on screen; CSS loops under the opening film are paused. Main-thread work during the transformation dropped from about 1150 ms to about 690 ms per 1.6 s at 4x slower CPU.
- 15b: the film is never slowed down any more (playbackRate changes made the decoder stutter). The vector locks to each painted film frame (requestVideoFrameCallback), transforms over the clip's last 0.6 s and the clip stops there on its last frame, with the plane still well inside the frame.
- 15c: no freeze at the end of the film. The plane hands over at 1.6 s and flies up into a cloud bank (assets/img/cloud-back.webp and cloud-front.webp, painted procedurally, moved only by transform). Under the cloud the film is swapped for the hero; the cloud streams away downwards, and contrail puffs (small composited elements in .ld-trail) follow the engines and fade out as the plane lands on the hero route. The loader then fades out over 0.6 s.

## Build 16
- Trade corridors (home 05) is now one pinned screen: night-blue sky, land as dots on a canvas (drawn once per size), Maharashtra as a pulsing amber hub. Scrolling opens one corridor at a time: the route draws with its carrier on the tip (plane for the UAE, ship for Sri Lanka and Russia, a container where the mode isn't stated), the map leans toward the market, its ring and label land, and the list on the left opens that market's details. The last part of the scroll pulls back to show all five. The list items jump to their corridor. On phones the map sits between the heading and the active market's card.

## Build 17
- Hero port scene: three crane hoists shuffle boxes (lower, pick, lift, travel, set down, then the same in reverse), red lamps blink on the cranes, a yard tractor shuttles along the quay, the ship's funnel smokes and its wake breathes, a second truck comes back along the road from behind the warehouse, gulls with a wingbeat and two thin clouds cross the sky, and the dotted route flows. Each loop ends where it starts or wraps off screen, so nothing visibly restarts; all of them pause while the hero is off screen (ambient() in home.js; hoist/tractor/gull/cloud in lineart.js).

## Build 18
- The headline is cargo: a gantry hook runs on a dashed rail above "Seven sectors. One standard." and, in an endless loop, lowers its spreader onto one letter, lifts it, lets it sway and sets it back (cargoHook() in home.js). Pointing at a letter queues it next. Letters are split per word (words never break) and the gradient line gives each letter its own slice of the gradient, so lifted letters keep their colour.
- The button's arrow ships out to the right and a new one rolls in from the left every 5.5 s; its hover fill rises with container-door ribs.
- Fixes: the ship's wake no longer crosses the quay wall; the warehouse is opaque, so the returning truck passes behind it.

## Build 19 (2026-12-26): black and white
- Every background is pure black or pure white; the blue-to-amber gradients and the drifting colour blobs are gone (`.grad` hidden). The plane's orange (#D2652B) is the one accent. Navy and cream were swapped to black and white across site.css.
- Black: hero, page heads, trade corridors, enquiry, footer. White: everything else.
- The chart (end of main.js): black grounds carry a faint graticule; a lens under the pointer lights it up (transform only, no repaint). In the hero the coordinate readout follows the lens. On touch screens the lens drifts on its own. Off for reduced motion.
- Headline: line two is drawn in outline; the letter on the gantry hook fills orange while it is lifted (`.ch.held`).
- Still film grain (assets/img/grain.png) over the page, under the opening. Header turns black glass or white glass with the section under it.
- Clouds (cloud-*.webp) got tighter, whiter edges so they read as clouds, not smoke, over the black hero.

## Build 19b (2026-12-26): venom transitions
- makeVenom() in main.js draws a black spread with tendrils as one SVG path (no filters, no canvas), with a thin light rim so it also shows on black.
- Opening: as the plane enters the cloud bank, black spreads out from behind it and swallows the white cloud, then a hole opens from the plane onto the black hero.
- Page changes: black spreads out from the link you clicked while the plane climbs to the middle; the next page opens out of the black from the centre as the plane flies off. The old light-blue sky sheet (.cv-sky) is hidden.

## Build 19c (2026-12-26): no pointer effect, moving chart background
- The pointer lens and the coordinates that followed it are gone; the hero readout is fixed on Pune again.
- Black grounds now carry a sea chart that moves by itself: contour lines (assets/img/contours.webp, one seamless 1200x800 tile made with /tmp/contour.py) drift sideways over 140 s, and two soft silver lights pass slowly behind them. Transform-only CSS animations; off for reduced motion.
- The chart stays hidden during the opening and fades in once it ends, so the opening keeps its frame rate.

## Build 20 (2026-12-26): floodlights and transport transitions
- UpFrama rejected the contour background and the plane transitions. The black grounds are now a port at night: floodlight beams from the crane tops and masts sweep slowly through the dark (narrow elements turned by CSS transform), with a low haze. Nothing follows the pointer. Hidden during the opening.
- Page changes: a full-screen black shipping container (ribs, corner castings, STRU 260701 7 markings, outlined STRIDE) carries the change. It takes turns between a truck (in from the right), a train (in from the left) and a crane (lowered from above). The next page opens as the same container moves on. makeHaul() in main.js; the kind is passed in sessionStorage (stride-haul).
- Jumps within a page (header links to a section on the same page, far # links outside the section index and FAQ) use the crane: the box drops, the page shifts behind it, and it is lifted away (STRIDE.shiftTo).
- The plane curtain and venom curtain are hidden; the opening film, title card and venom cloud shift are unchanged.

## Build 20b (2026-12-26): black and white opening
- The opening film is re-graded to black and white from the original clip (same 1.2 s to 5.03 s cut, 92 frames, 1080p): intro-av1.mp4 about 0.77 MB, intro.mp4 about 2.1 MB, poster regenerated. ffmpeg: hue=s=0, eq contrast 1.12, gamma 0.97.
- The vector plane is grey to match: the two opening renders (plane-film/plane-flat.webp) are converted by luminance, and the inline plane's --vp-* colours are set to the luminance of each original colour (end of site.css). The cloud bank and loader sky are neutral grey too.

## Build 21 (2026-12-26): the horizon background
- From UpFrama's reference video (laptop mock-up of a dark site with curved glowing light rims; used only as a reference, nothing taken from it): black grounds now sit under a lit horizon, the edge of a huge globe drawn as a fine white rim with a soft glow, rising behind the port line art. Two points of light glide along the rim like sunrise moving round the earth, and the glow breathes. The rim and glow are painted once (radial gradients, no shadows); only two small lights (transform) and an opacity move. Floodlights removed. Off for reduced motion; paused off screen and during the opening.

## Build 21b (2026-12-26): glass background
- UpFrama wanted the background glossy and glassy, not matte (reference video looked at again; stills only, nothing copied). The horizon is replaced: black grounds are dark glass with two curved glass sheets coming down the sides and curling in toward the foot, each with a sharp specular rim and a second reflection line, plus a soft glossy floor glow. Pre-rendered white-on-alpha images (assets/img/glass-*.webp, made with /tmp/glass.py: wide, tall for portrait screens, page for the inner page heads with a shorter left sheet so it stays clear of the text).
- Every 9 s a shine runs across the glass: a soft window slides over a brighter copy of the rims (both moved by transform). The sheets breathe slightly. Hidden during the opening; off for reduced motion.

## Build 21c (2026-12-26): glossy glass finish, smaller hero
- The film grain overlay is gone (it read as paper). Black grounds carry a lacquer reflection; the glass images are re-rendered at 2560x1440 (portrait 1440x2560) with a second inner glass sheet and a soft diagonal reflection. Footer and corridors get a glossy black gradient.
- White sections are porcelain instead of flat paper: soft grey reflections over a white-to-#F7F7F7 gradient.
- Buttons are glass pills (gradient body, top gloss, inner highlights); the header turns to frosted glass when it goes solid, and its Partner button is a frosted glass pill.
- Hero headline about 20% smaller (min(clamp(40px, 6.6vw, 128px), 13.5vh); phones min(clamp(34px, 10.8vw, 70px), 8.6vh)), the side copy is centred on it, and the hero button is a size smaller.

## Build 21d (2026-12-26): colour inside the glass, boxy glass navbar
- The glass sheets now carry colour (cyan and indigo on the left, magenta and orange on the right). The colour layer is the glass image used as a CSS mask over a gradient; the white specular rims stay on top. A soft indigo glow sits at the foot of each black ground, and white sections pick up a faint matching tint.
- Navbar: a floating row of three glass boxes (brand, links, call to action) with square corners and little corner castings like a shipping container. The links are cells split by hairlines with an orange bar on hover. The Partner button is orange glass, and the Divisions menu opens as a dark glass box. The boxes turn white glass over white sections. The Divisions index bar is frosted glass.

## Build 21e (2026-12-26): smooth glossy navbar, more glass light, headlight buttons
- Navbar: UpFrama found 21d too boxy. It is now one smooth glass capsule (rounded, frosted, top gloss) with pill-shaped link highlights and a glossy orange pill button; it turns white glass over white sections. The Divisions menu has rounded corners.
- The glass background has two shines, so a light runs along the curved lines every 3 s (it was every 9 s).
- Headlight buttons (main.js, last IIFE): every .btn carries an <i class="beam">. On hover or keyboard focus, a lens line flickers on at the button's right edge and a violet cone of light fans out ahead of it (conic gradient with a radial mask, transform and opacity only). Main buttons also switch on once for about 2 s when they first scroll fully into view, after the opening. The old orange hover fill is off. On white sections the cone is a softer haze.

## Build 21f (2026-12-26): fast direct plane landing, glow lines on the glass
- Opening: once the cloud covers the film, the hero opens and the vector plane flies straight onto its place on the hero route in one 1.25 s curve (power2.inOut), shrinking and turning to the route heading on the way. The old drift to mid-sky with banking is gone. The venom opens in 0.85 s. About 2 s faster overall.
- To keep that flight smooth: the port line art draws in only after the plane lands (home.js heroIntro, fromIntro offsets); the page's paused CSS loops are released 2.4 s after landing; the glass is painted once under the opaque loader before the film (.has-preloader .glass stays visible, its loops paused); its large pictures are decoded after load.
- Glow lines: a new .gl-rim layer keeps the white rims on all the time, with a coloured glow under them (glass-*-glow.webp, blurred from the rim images and tinted by a masked gradient). It breathes with the glass.

## Build 21g (2026-12-26): glowing curves that always show
- UpFrama saw the background curves disappear. Likely cause: the coloured glass and glow used CSS image masks, and browsers only load mask images when the host sends CORS headers, so on some hosts they never showed. The colour is now baked into plain pictures (glass-*-c.webp for the glass, glass-*-glowc.webp for a wider, brighter glow), used as ordinary backgrounds. No image masks are left. The old glass-*-glow.webp are unused.

## Build 21h (2026-12-26): softer glow
- UpFrama wanted the glow blurrier and a little lower, clean and smooth. glass-*-glowc.webp are re-rendered from the rim images with only wide blurs (no tight halo), capped at about 60% strength, and the glow layer shows at 80%.

## Build 21i (2026-12-28): curves back to black and white
- UpFrama wanted the background curves to match the black and white palette. glass-*-c.webp and glass-*-glowc.webp are recoloured to white and silver (same shapes and soft glow), the glow at the foot of the black sections is neutral white, and the white sections lost their colour tint. The headlight beam on buttons is unchanged (violet).

## Build 21j (2026-12-28): white headlight
- UpFrama asked for the button beam in white or grey to match the theme. The beam, lens glow and button halo are white and silver on black; on white sections the beam is a soft grey haze.

## Build 21k (2026-12-29): container doors section, detailed and seamless
- UpFrama found the doors section plain and AI-looking, with an empty white opening (and stray marks in it: the yard was scaled off-screen and the headline was mid-rise behind it).
- The doors are now drawn in home.js (doorLeaf): corrugated panels, header and sill rails, corner castings, hinges, two lock rods per leaf with cam keepers and handles, the box's markings (STRU 260701 7, 45G1, max gross/tare/net, CSC plate) and an orange bolt seal.
- The inside of the box (holdSVG, prepended into .cabin): one-point perspective walls with ribs, ceiling bows, floor boards, lashing rings, palletised cartons, a strip light, and the far end open to daylight with a cargo manifest: origin Pune, India; bound for UAE, Sri Lanka, Qatar, Russia, Philippines; 7 divisions on board.
- Scroll story (pin 240%): seal is cut, handles swing, doors open, the strip light flickers on and daylight spills in, then the camera walks through the box until the lit far end fills the screen and becomes the white page; the headline rises over the yard. The yard is recoloured to greys with a few accent-orange boxes.

## Build 21l (2026-12-29): walk-through fills the screen
- UpFrama found the 21k ending (a blank white far end, flat brown cartons) poor. The far end of the box is now open onto the page itself: the .inside layer (yard + headline) sits behind the box, scaled to fit the far end, and one walk value grows the box and the page together (page scale = min(1, 0.34 x box scale x 1.12)), so you step out of the container straight into the headline scene with no blank moment. The headline is already up when the doors open.
- Cargo: shrink-wrapped pallets in graphite and silver with gloss streaks, carton seams, pallet bases with fork openings, orange ratchet straps, and corridor labels (PUNE to UAE, QATAR, SRI LANKA, RUSSIA, PHILIPPINES). The floor is graphite.
- Phones: the inside of the box is sized so its opening lines up with the doors, and a black frame surrounds it.

## Build 21m (2026-12-29): clean start and end for the container walk-through
- UpFrama saw a glitchy start and a sudden cut at the end while scrolling. Checked this time by filming live scrolls (/tmp/scripts/film2.js, CDP screencast), not stills.
- Way in: while the section rises into view, the container end grows from about 58% size on the white page to fill the screen just as it pins (scrubbed), so there is no hard black edge.
- Order (pin 260%): unlock (seal, handles), open (doors, lamp flicker, daylight), walk (sine.inOut, one value drives box and page), settle (yard fades to 35%, headline lifts 5vh). The headline is in place from the start, so nothing rises half-way inside the far window.
- End: the box fades over the last 22% of the walk instead of being hidden in one frame (that popped the last pallet off the screen edge). The yard fades into white at its foot (.inside::after), so the next section follows without a seam.

## Build 21n: divisions yard (2026-12-29)
The home divisions list was rebuilt as a container yard, with the idea taken from a claw-machine reference. Seven containers stand in rows at depth, one per division. A port spreader on two cables picks a container, lifts it to centre and opens its side doors on that division (tag, four capabilities and a link). Picking another container returns the first one before the next lift. It starts with 01 when the section comes into view. Driven by yardSec() in home.js, styled in the "Build 21n" CSS block. The old rows()/preview() code is unused.
Build 21n-b: the yard now holds on screen for an extra half screen of scroll (pin), and while it fills the view, the wheel scrolls at half speed. The speed eases in and out over 0.6 s through Lenis virtualScroll.options.
Build 21n-c: the yard pin was refreshed after the Port to port pin (refreshPriority -1), so that section pinned about half a screen early and drew over the yard. The yard pin now uses refreshPriority 1.5 (doors 3 > yard 1.5 > route 1), so the pins refresh in page order.
Build 21n-d: on file:// a new page painted the curtain as plain black for about 3 frames before main.js built the container. The container markup is now static inside .curtain on every page (build.js), an inline script adds html.haul-in when a haul is pending, and makeHaul reuses that markup. Filmed over file://: 3 plain-black frames before the fix, none after.

## Build 21o: About as a parcel sorting line (2026-12-29)
UpFrama found the About statement and the four stats AI-looking and wanted the content to arrive by a transport animation. The section is now one pinned screen, scroll-driven by sorter() in home.js. The statement's words ride in from the right on a roller conveyor, small and grey, queued like parcels. They pass a scanner arch and each word pops up into its place in the sentence. Then four labelled parcels (glossy black, silver, graphite and white, with orange tape, shipping labels and barcodes) roll in and stop on the belt as the facts 07, 05, 4-tier and <24h. The belt ribs and rollers move only with scroll. The animation starts at 'top 70%', so the belt is already loaded when the pin begins. Word positions are measured again after the web fonts load. Pin refreshPriority is 4, above the doors' 3.

## Build 21p: client logo (2026-12-30)
UpFrama supplied nine STRIDE logo and brand images. They are gold and silver 3D renders on dark or navy backgrounds, and they say "Est. 2027" and list a different set of divisions, which is not yet confirmed. The logo, a globe wrapped by an S-shaped swoosh and an orbit, is redrawn as a clean vector (assets/img/stride-logo-mark.svg, and mark() in _source/lineart.js). The S and globe are in currentColor (white on black, black on white), and the orbit is in the site's orange in place of gold. It is used in the header, the footer and the favicon. The wordmark is set in Archivo 800, extra wide and slanted, to echo the logo's lettering. The banner artwork itself is not used on the site (navy and gold, and its text conflicts with the confirmed facts).

## Build 21q: client port scenes as backgrounds (2026-12-30)
UpFrama asked for the supplied brand images to be used as backgrounds. Three text-free scenes were cut from them (no logo, "Est. 2027" or division cards), graded to black and white, and their edges faded to black in the files: port-pano.webp (ship, plane, truck, cranes) behind the page heads on Divisions, Contact and Legal; port-cranes.webp (cranes and truck) behind the enquiry section; ship-plane.webp behind the footer. They are CSS backgrounds only, with no animation.
Build 21q-b: UpFrama asked for HD backgrounds. The supplied crops are only 396 to 1536 px wide, so they were upscaled 4x with the EDSR super-resolution model (OpenCV dnn_superres, /tmp/sr/up.py), then re-graded with a light unsharp mask and saved as WebP at quality 88 (pano 3200 px wide, cranes 1584 x 1800, ship 1600 x 1620).
#   S T R I D E  
 