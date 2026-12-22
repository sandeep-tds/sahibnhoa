# An Adventure to Remember — current game design

## Presentation and access

The opening uses the approved watercolor cover, tux/dress selection cards, and the tagline **Sahib & Hoa. One forever.** Character and scene text uses their names, without numbered-player labels. Menus keep future cities hidden. The game is a free static site, with no backend or paid assets. The public root URL and existing QR now open the finished game; the construction screen is retired. The source lives in v2/, with a local preview on port 4173.

Passwords are case-insensitive: **stg** for Sahib, **htb** for Hoa, **HHL Leipzig** for the shared chapter, and **HTTYD**, **TO** or **B** for Ha Long Bay. Completing both opening arcs or entering both valid ticket codes unlocks Leipzig; the movie ticket unlocks Ha Long Bay. Continue restores device-local checkpoints. Reset removes only the game's own save.

Portrait gameplay fills the remaining viewport. Text and characters render at device pixel density, while town scenery retains its pixel aesthetic. Objectives use 15 px text, controls/status 14 px and half-screen conversations 18 px. Puzzle controls stay visible. The showdown and suitcase scenes have large portrait artwork, followed by a separate **View your ticket** screen. MAP switches between a following camera and a full-town overview.

## Sahib / Delhi

Delhi includes India Gate, CP / Connaught Place, IGI airport, Cyber Tower / Cyber City, Dwarka Sector 10 metro, an auto-rickshaw and a chole-bhature stall. Extra bunting, the chai counter and decorative trees are removed for clearer landmark sightlines. Food-vendor speech wraps within a clipped, viewport-contained bubble. Dilliwala stands ahead of the auto and offers random street lines.

Monku cheers Sahib on and curses Anand in censored Roman Hindi. Anand blocks the airport and ends his second message with “Sahib, lod**!” The legal midgame chess puzzle has forced mate in three: **Nh6+ Kh8 Qg8+ Rxg8 Nf7#**. All legal moves are accepted; Anand chooses legal defensive replies. Hints and resets are available, and full move history saves.

After checkmate, a cartoon knockout shows Sahib punching Anand, cartoon stars, a censored exclamation and a Thug Life pose. “Ab kaun hai, lod**?” appears inside the artwork as a speech bubble. The scene fills the portrait viewport. The ticket reveals **Leipzig**. Delhi has a prominent synthesized two-headed dhol rhythm, tumbi-style plucks and harmonium-style chords, while the showdown keeps its swagger beat.

## Hoa / Hanoi

Hanoi retains the Temple of Literature, Nội Bài airport, Old Quarter shophouses, lanterns, scooters, a cyclo, bún-chả vendor and Hoàn Kiếm Lake. There is one café and one red-and-white Mixue ice-cream shop. Huyen cheers Hoa on; Prof. Pierre Féniès sets an operations assessment.

The pipe puzzle connects IN, a circle, triangle, square and OUT. Letters stay hidden until the whole route connects, then reveal **H H L**. Rotations save, with hints and reset available. Hoa's full-height portrait departure shows packing, a farewell to Huyen and boarding her flight, with an original bright country-pop melody. Her ticket reveals **HHL**.

## Combining ticket codes

After completing either opening arc, the ticket screen presents separate fields for **Sahib’s code** and **Hoa’s code**, prefilling any saved codes. Entering **Leipzig** and **HHL** unlocks Leipzig without marking an unplayed local arc complete. The couple can play on separate phones and share their ticket halves. Entries ignore case and whitespace; missing or incorrect codes are identified without changing unlocked progress.

Each field has **GET CODE**, which optionally starts that beginning again to find its code, while retaining progress in the other chapters. Input drafts save. The screen scrolls within the portrait viewport when necessary.

Music is enabled by default, starts on touch release or click and remembers an explicit mute choice.

## Together / Leipzig and a later movie night

The first visit shows separate train-carriage arrivals, Sahib and Hoa walking towards each other at **HHL Leipzig**, then graduation after an explicit time jump. These stages save independently. HHL also appears in the walkable city alongside Altes Rathaus, Thomaskirche, a café, bicycles and a tram. The couple temporarily wears graduation gowns and caps.

Sandeep first congratulates them on graduating. They suggest celebrating with a movie and he agrees. The three automatically walk together. A **Some time later…** card places the movie night much later, in an unnamed city. Its header says **Movie night**, preserving the actual chronology. Sandeep follows them on later town visits; leaving or resetting stops active walks.

The theatre shows all three seated facing the screen, without their name labels. A drawn DreamWorks moon-and-fishing-boy logo appears for **How to Train Your Dragon**, still the current best guess. Retry films use a neutral screen.

**Name the movie** appears inside the hangman area. Every occurrence of one correct vowel is given at the start, without using a mistake; it survives reloads. Five incorrect letters lose the round. The figure progressively adds head, torso, arms and legs. Retrying chooses **The Odyssey** or **Ballerina**, always different from the last film. Guesses and the selected film save. Winning reveals a working cruise password: **HTTYD**, **TO** or **B**.

## Together / Ha Long Bay

Sahib and Hoa surf together, jumping over sharks and ducking beneath low storm clouds. Swipe up to jump and down for a 900 ms duck; the buttons and keyboard remain available. Swiping up clears the temporary duck. Android audio unlocks on touch release/click and retries an earlier blocked resume on later gestures. The existing fair collision model and 185-to-325 px/s speed ramp remain. Boats, clouds, sharks and limestone scenery now use detailed smooth curves at device pixel density.

The target is **368**, shown prominently inside the gameplay screen. A clean run lasts about 50 seconds. Victory saves immediately, then the waves settle over a four-second approach to a decorated island. Their board moves to shore and the image fades into Oakwood. Leaving during this landing preserves the win. Wipeouts allow unlimited retries and preserve earlier chapters.

## Oakwood Island and ballroom dinner

The island has a flower-covered arch, aisle arrangements, seated guests and a Vietnamese MC in a green suit holding a microphone. Hoa stands on the left and Sahib on the right. They change into wedding clothes, and the rings animate in both directions: Sahib to Hoa, then Hoa to Sahib. Before the kiss, Sahib raises his hand and jokes, “Everyone, eyes closed! This scene is invite-only!” The seated guests and host visibly close their eyes. Both characters move towards each other, with floating hearts. The host has no label under him. There is no vows dialogue. The globally familiar public-domain **Bridal Chorus / Here Comes the Bride** plays during the ceremony.

The couple proceeds to an indoor ballroom with chandeliers, draped windows, flowers and dinner tables. They sit together while Sandeep walks in with an envelope. The letter remains hidden until **Read the letter** is tapped. Sandeep's full supplied wording appears with paragraphs, bold introductions, signature and gift reveal preserved. The ballroom has its own gentle music.

**Send the secret message** opens WhatsApp with exactly:

> Sahib & Hoa forever! Now its our time to be Jason & Lucia

Instructions explicitly tell them to select **Sandeep** from their WhatsApp contacts and tap Send. The empty phone-number setting enables the contact picker. Sending is manual; the app does not transfer money. Wedding replay is separate from surfing. Themes crossfade over 450 ms; the letter has quieter music. Read unfolds the envelope before revealing the text. **Copy message** provides clipboard and manual-selection fallbacks.

## Persistence and checks

The device-local save stores unlocked and completed chapters, town position, legal chess history, pipe rotations, movie guesses, tickets, the best surf score, Leipzig intro stage and wedding stage. Older completed Ha Long Bay saves enter the revised wedding without repeating surfing. Earlier vows checkpoints map to rings or kiss. Older kiss checkpoints include the new close-your-eyes scene before the kiss; completing that scene saves its checkpoint. Earlier final letters return to the envelope Read step.

Verification covers chess legality, pipe connectivity, movie retries and free vowels, pathfinding and party followers, reset behavior, surfing collisions and an actual 368-point browser run. Browser checks also exercise arrivals, graduation dialogue, later movie night, the smooth landing, rings/kiss, automatic ballroom envelope delivery, the letter gate and the exact WhatsApp draft. The Delhi, wedding and ballroom audio arrangements render successfully. Portrait checks cover 320 × 568, 390 × 844 and 430 × 932, including visible controls, large cutscene artwork, contained speech and saved/reloaded scenes.
