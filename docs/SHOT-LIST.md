# Video Shot List: Chapter I, The Compass of Evermore

> Generated from the story files by `npm run shots`. Don't edit by hand: change the content and re-run, and this list stays in sync with what the game plays. A spreadsheet version for tracking production is in [shot-list.csv](shot-list.csv).

## How the videos work

- **One clip = one line of dialogue.** When a child taps, the screen plays the clips for that moment back to back. Example: on a birthday, Donobaris plays `birthday.mp4` then `hint-missing-mushrooms.mp4`.
- **Put each file in `media/<folder>/` with exactly the name listed.** Donobaris's clips go in `media/donobaris/` and are shared by his Study and every mirror. A file in a screen's own folder overrides the shared one (e.g. a portrait-shaped version for a mirror).
- **Missing clips are fine.** That moment shows the caption, animation and sound instead, so you can open with P1 and add the rest over time.
- **Never say the child's name or a number on camera.** The video can't know them. Film the **"Say this"** column, which already uses "young adventurer". The caption under the video shows the personal version with the child's name and progress.

## Filming rules

- **Keep the bottom third clear.** Captions cover roughly the lower 30% of the screen. Frame faces in the upper two-thirds.
- **Start and end every clip on the same neutral pose as the idle loop,** so clips cut cleanly into each other and back to idle.
- **Idle loops:** 20–60 seconds, no speech, seamless loop, subtle life (breathing, blinking, leaves, flickering candles).
- **Short wins.** Under 20 seconds for everything except the opening cinematic and the finale. Kids are mid-run.
- **Narration in the script** (e.g. *"The portrait's eyes open slowly"*, *\*hic\**) is action to perform or animate, not words to say.
- **Shoot Donobaris in 4K landscape, centred, with headroom,** so the same take can be cropped to portrait for mirror screens.
- **Export:** 1080p H.264 MP4, AAC audio, all clips mastered to the same loudness (about −16 LUFS) so no screen is suddenly louder.

## Summary

| Priority | What it's for | Clips | Speech (approx.) |
|---|---|---|---|
| **P1 Pilot** | The Rootbeard pilot: Donobaris's opening + Rootbeard's quest | 12 | 2.2 min |
| **P2 Opening** | Everything needed to open with the full Chapter I story | 48 | 8.3 min |
| **P3 Polish** | Variety, birthdays, artifacts and other extras | 36 | 4.7 min |
| **Total** | | **96** | **15.1 min** |

| Folder | Character | Clips | Speech |
|---|---|---|---|
| `media/donobaris/` | Donobaris | 32 | 4.9 min |
| `media/rootbeard/` | Old Rootbeard | 8 | 1.3 min |
| `media/gribble/` | Gribble the Goblin | 8 | 1.3 min |
| `media/ember/` | Ember | 8 | 1.3 min |
| `media/merlins-echo/` | Merlin's Echo | 8 | 1.3 min |
| `media/whistlebottle/` | Professor Whistlebottle | 8 | 1.3 min |
| `media/hollow-portrait/` | The Hollow King | 9 | 1.6 min |
| `media/tavern-portrait/` | Donobaris (portrait) | 8 | 1.2 min |
| `media/compass/` | Donobaris | 4 | 0.9 min |
| `media/donobaris-study/` | Donobaris | 1 | 0.0 min |
| `media/mirror-elderwood/` | Donobaris | 1 | 0.0 min |
| `media/mirror-keep/` | Donobaris | 1 | 0.0 min |

## media/donobaris/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `intro.mp4` | First time a child taps in his Study (the opening cinematic) | Oh! Good heavens. Visitors! Forgive me, I wasn't expecting anyone for another hundred years or so. My name is Donobaris. Wizard, wanderer, occasional dragon wrangler. This is the Compass of Evermore... or what's left of it. Last night someone stole its heart, and now the magic of our world is coming undone. I need adventurers. Brave ones. Clever ones. Ones who aren't afraid to get a little lost. Take your wand, young adventurer. Your first journey takes you into Elderwood Forest. Find Old Rootbeard, and tell him Donobaris sent you. Oh, and whatever you do, never trust a goblin who offers you a sandwich. | 43 | P1 Pilot |
| `mirror-first.mp4` | First time a child meets him in a mirror instead of the Study | The glass ripples, and an old wizard peers out. Ah, young adventurer! Don't be alarmed, I'm not stuck in here. I just use mirrors to keep an eye on things. It's quicker than walking. | 15 | P2 Opening |
| `seek-missing-mushrooms.mp4` | Sending the child to start "The Missing Mushrooms" | Your next journey, young adventurer: find Old Rootbeard in Elderwood Forest. | 5 | P1 Pilot |
| `hint-missing-mushrooms.mp4` | Child is partway through "The Missing Mushrooms" | Old Rootbeard has lost three enchanted mushrooms: the Mooncap, the Embercap and the Starlight. Touch each one with your wand. | 9 | P1 Pilot |
| `return-missing-mushrooms.mp4` | Child found everything for "The Missing Mushrooms" but hasn't gone back | Splendid, young adventurer! You've found everything Old Rootbeard asked for. Hurry back and tell them! | 7 | P1 Pilot |
| `seek-gribbles-challenge.mp4` | Sending the child to start "Gribble's Ridiculous Challenge" | Your next journey, young adventurer: find Gribble the Goblin in Goblin's Hollow. | 6 | P2 Opening |
| `hint-gribbles-challenge.mp4` | Child is partway through "Gribble's Ridiculous Challenge" | Gribble has hidden three goblin coins: one at the TOP of the Dragon's Roost tower, one high up in Moonbounce Hollow, and one somewhere in the Tavern. | 12 | P2 Opening |
| `return-gribbles-challenge.mp4` | Child found everything for "Gribble's Ridiculous Challenge" but hasn't gone back | Splendid, young adventurer! You've found everything Gribble the Goblin asked for. Hurry back and tell them! | 7 | P2 Opening |
| `seek-embers-eggs.mp4` | Sending the child to start "Ember's Lost Eggs" | Your next journey, young adventurer: find Ember in Dragon's Roost. | 5 | P2 Opening |
| `hint-embers-eggs.mp4` | Child is partway through "Ember's Lost Eggs" | Ember's three real eggs (speckled, striped and golden) are hidden in the Dragon's Roost. Climb up and find them! | 9 | P2 Opening |
| `return-embers-eggs.mp4` | Child found everything for "Ember's Lost Eggs" but hasn't gone back | Splendid, young adventurer! You've found everything Ember asked for. Hurry back and tell them! | 7 | P2 Opening |
| `seek-singing-stones.mp4` | Sending the child to start "The Singing Stones" | Your next journey, young adventurer: find Merlin's Echo in The Caverns of Echo. | 6 | P2 Opening |
| `hint-singing-stones.mp4` | Child is partway through "The Singing Stones" | Touch the Singing Stones in Merlin's order: Amethyst, Sapphire, Emerald, Ruby. Purple, blue, green, red! | 7 | P2 Opening |
| `return-singing-stones.mp4` | Child found everything for "The Singing Stones" but hasn't gone back | Splendid, young adventurer! You've found everything Merlin's Echo asked for. Hurry back and tell them! | 7 | P2 Opening |
| `seek-revealing-potion.mp4` | Sending the child to start "The Revealing Potion" | Your next journey, young adventurer: find Professor Whistlebottle in The Alchemist's Quarter. | 6 | P2 Opening |
| `hint-revealing-potion.mp4` | Child is partway through "The Revealing Potion" | Professor Whistlebottle's recipe: first Moonwater, then Pixie Dust, then Dragon Pepper. Never the pepper first! | 7 | P2 Opening |
| `return-revealing-potion.mp4` | Child found everything for "The Revealing Potion" but hasn't gone back | Splendid, young adventurer! You've found everything Professor Whistlebottle asked for. Hurry back and tell them! | 7 | P2 Opening |
| `seek-lost-king.mp4` | Sending the child to start "The Lost King" | Your next journey, young adventurer: find The Hollow King in The Hollow Keep. | 6 | P2 Opening |
| `hint-lost-king.mp4` | Child is partway through "The Lost King" | Inside the Hollow Keep, find the Forgotten Letter, the Little Music Box and the Child's Crown. They tell the Hollow King's story. | 10 | P2 Opening |
| `return-lost-king.mp4` | Child found everything for "The Lost King" but hasn't gone back | Splendid, young adventurer! You've found everything The Hollow King asked for. Hurry back and tell them! | 7 | P2 Opening |
| `ready.mp4` | Child holds all six pieces | Six pieces, young adventurer! SIX! Bring them to my Tower, to the Compass of Evermore. I'll put the kettle on. | 9 | P2 Opening |
| `epilogue.mp4` | Child already finished the chapter | Young adventurer, Guardian of Evermore! The Compass keeps pointing beyond the Northern Sea. I've packed a satchel. Have you? Our next adventure is coming soon. | 11 | P2 Opening |
| `wander-1.mp4` | Nothing specific to do right now (random) | I once got lost for forty years looking for my spectacles. They were on my head. | 7 | P3 Polish |
| `wander-2.mp4` | Nothing specific to do right now (random) | Remember, the creatures of Wonderwyld remember everyone who's kind to them. | 5 | P3 Polish |
| `wander-3.mp4` | Nothing specific to do right now (random) | Have you tried the donuts at The Wandering Wizard? Purely for research. I'm writing a book. | 7 | P3 Polish |
| `birthday.mp4` | Plays first when staff switch on a child's birthday | And what's this? My Compass tells me it's young adventurer's BIRTHDAY! Happy birthday, young adventurer! | 7 | P3 Polish |
| `welcome-back.mp4` | Plays first on a returning child's first tap of a new day | Young adventurer! You came back! The kingdom hasn't been the same without you. | 6 | P3 Polish |
| `artifact-wanderers-wand.mp4` | First time a child brings The Wanderer's Wand to him | Ah, a Wanderer's Wand! I carved my very first one from a branch that fell on my head. A sign, I thought. Mostly it was a headache. | 12 | P3 Polish |
| `artifact-medallion.mp4` | First time a child brings The Wanderer's Medallion to him | The Wanderer's Medallion! Only travellers who mean to go very far wear one of those. Keep it close to your heart, it hums when adventure is near. | 12 | P3 Polish |
| `artifact-book-of-evermore.mp4` | First time a child brings The Book of Evermore to him | The Book of Evermore! Write everything down, young scholar. Every clue, every creature. I wrote mine in invisible ink once. Still can't find it. | 11 | P3 Polish |
| `artifact-donobaris-wand.mp4` | First time a child brings The Wand of Donobaris to him | Wait... is that MY wand? No... no, mine is right here. But it's a remarkably good likeness. Treat it well, and it may surprise you one day. | 12 | P3 Polish |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/rootbeard/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (The biggest tree in Elderwood Forest) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P1 Pilot |
| `offer-missing-mushrooms.mp4` | Gives the quest "The Missing Mushrooms" | Hrrrmmm... Ah! Another young adventurer! Donobaris sent you? Good. I am Rootbeard, keeper of the Elderwood. When the Compass shattered, I lost three enchanted mushrooms. The Mooncap, the Embercap and the Starlight. Find them, young adventurer, and I shall give you what I have been guarding. | 19 | P1 Pilot |
| `incomplete-missing-mushrooms.mp4` | Child comes back before finding everything | You haven't found all my mushrooms yet. Keep searching, little one. Look high and low... especially low. Mushrooms are shy. | 9 | P1 Pilot |
| `complete-missing-mushrooms.mp4` | Quest complete (the big celebration) | My mushrooms! All three! You have the eyes of an owl and the heart of an oak, young adventurer. Take this: the Compass Needle. It fell into my roots the night the Compass broke. | 15 | P1 Pilot |
| `done-missing-mushrooms-1.mp4` | Chatter after the quest is done (random) | Hrrrmmm. I remember the day Donobaris planted his first acorn. He planted it upside down. | 7 | P1 Pilot |
| `done-missing-mushrooms-2.mp4` | Chatter after the quest is done (random) | The forest is talking about you, young adventurer. Mostly good things. The squirrels have opinions. | 7 | P1 Pilot |
| `done-missing-mushrooms-3.mp4` | Chatter after the quest is done (random) | Have you heard the stones singing in the Caverns of Echo? They haven't sung like that in a thousand years. | 9 | P1 Pilot |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/gribble/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (A crooked merchant stall in Goblin's Hollow) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |
| `offer-gribbles-challenge.mp4` | Gives the quest "Gribble's Ridiculous Challenge" | Psst! Customer! Gribble's got a deal for you. A shiny golden ring, very rare, fell from the sky, totally not part of any magical compass. It's yours... IF you find my three lucky coins. One at the very top of the dragon tower. One way up high where the moonbounce goes BOING. And one in the tavern, under something. Go on, then! Sandwich for the road? No? Suit yourself. | 29 | P2 Opening |
| `incomplete-gribbles-challenge.mp4` | Child comes back before finding everything | Not all the coins yet? Gribble does not accept partial payment! Climb! Bounce! Look under benches! | 7 | P2 Opening |
| `complete-gribbles-challenge.mp4` | Quest complete (the big celebration) | All THREE coins?! Nobody ever finds all three! Fine, FINE. A deal is a deal. One Golden Ring... which Gribble did NOT steal, he FOUND it. Tell Donobaris that. Specifically that. | 13 | P2 Opening |
| `done-gribbles-challenge-1.mp4` | Chatter after the quest is done (random) | Gribble's new deal: one slightly used sock. Very magical. Probably. | 5 | P3 Polish |
| `done-gribbles-challenge-2.mp4` | Chatter after the quest is done (random) | You again! Gribble likes you, young adventurer. Don't tell anyone. Bad for business. | 6 | P3 Polish |
| `done-gribbles-challenge-3.mp4` | Chatter after the quest is done (random) | Donobaris says never trust a goblin with a sandwich. Rude! The sandwich was only a LITTLE cursed. | 8 | P3 Polish |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/ember/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (At the foot of the Dragon's Roost climbing castle) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |
| `offer-embers-eggs.mp4` | Gives the quest "Ember's Lost Eggs" | *hic* Oh! Hello! *hic* Sorry, I'm still learning to breathe fire, I get hiccups. When the Compass broke, a shiny round thing landed in my nest, and I thought it was one of my eggs! But now my REAL eggs are scattered all over the Roost. Can you find all three, young adventurer? I'm a bit scared of heights. Which is awkward. For a dragon. | 27 | P2 Opening |
| `incomplete-embers-eggs.mp4` | Child comes back before finding everything | There are still eggs out there! The others must be higher up. Be brave. Braver than me, anyway. | 8 | P2 Opening |
| `complete-embers-eggs.mp4` | Quest complete (the big celebration) | My eggs! All safe! You're the bravest adventurer in the whole kingdom! Here, this shiny not-an-egg is yours. Donobaris calls it the Ember Gear. And look... *fwoooosh* I DID IT! My first flame! You helped me find my courage, young adventurer! | 17 | P2 Opening |
| `done-embers-eggs-1.mp4` | Chatter after the quest is done (random) | *fwoosh* Look, young adventurer! I can make smoke rings now! ...That one was a square. | 7 | P3 Polish |
| `done-embers-eggs-2.mp4` | Chatter after the quest is done (random) | My eggs are going to hatch one day. I'm going to name one after you. | 7 | P3 Polish |
| `done-embers-eggs-3.mp4` | Chatter after the quest is done (random) | I climbed one whole step today. Tomorrow, two steps! | 5 | P3 Polish |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/merlins-echo/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (A glowing pool screen deep in the Caverns of Echo) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |
| `offer-singing-stones.mp4` | Gives the quest "The Singing Stones" | The pool shimmers, and an old voice echoes from very far away... I am Merlin, or rather, the echo of him. Long ago I taught a clumsy young apprentice named Donobaris in these very caves. The Silver Dial is sealed inside the Singing Stones. Wake them in the right order, young adventurer: Amethyst... Sapphire... Emerald... Ruby. Purple, blue, green, then red. | 25 | P2 Opening |
| `incomplete-singing-stones.mp4` | Child comes back before finding everything | The stones are still waiting for their song. Remember: Amethyst, Sapphire, Emerald, Ruby. Purple, blue, green, red. | 8 | P2 Opening |
| `complete-singing-stones.mp4` | Quest complete (the big celebration) | Listen... the stones are singing together for the first time in a thousand years. Beautiful. The Silver Dial is yours, young adventurer. Tell Donobaris his old teacher says hello, and that he still owes me a book. | 16 | P2 Opening |
| `done-singing-stones-1.mp4` | Chatter after the quest is done (random) | Every word ever spoken in these caves still echoes somewhere. Even Donobaris's terrible jokes. | 7 | P3 Polish |
| `done-singing-stones-2.mp4` | Chatter after the quest is done (random) | Donobaris once tried to sing to these stones. They hid for a week. | 6 | P3 Polish |
| `done-singing-stones-3.mp4` | Chatter after the quest is done (random) | Magic is a lot like music, young adventurer. It's best when everyone plays together. | 7 | P3 Polish |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/whistlebottle/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (Behind the cauldron in the Alchemist's Quarter) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |
| `offer-revealing-potion.mp4` | Gives the quest "The Revealing Potion" | AH-HA! An assistant! Excellent! Put on these goggles. Not those, those are for soup. The Celestial Lens is invisible, young adventurer, and only a Revealing Potion can make it appear! The recipe: FIRST the Moonwater, THEN the Pixie Dust, and LAST the Dragon Pepper. Never the pepper first. We don't talk about what happens if the pepper goes first. | 25 | P2 Opening |
| `incomplete-revealing-potion.mp4` | Child comes back before finding everything | The potion isn't finished! Next ingredient, quickly! Moonwater, then Pixie Dust, then Dragon Pepper! | 7 | P2 Opening |
| `complete-revealing-potion.mp4` | Quest complete (the big celebration) | *BLOOP* *FIZZ* *POP* IT WORKED! Look, there in the steam: the Celestial Lens! Take it, take it! Oh, this is the best day of my career. Apart from the day I invented self-buttering toast. | 15 | P2 Opening |
| `done-revealing-potion-1.mp4` | Chatter after the quest is done (random) | I'm working on a potion that makes broccoli taste like donuts. Results so far: donuts that taste like broccoli. | 9 | P3 Polish |
| `done-revealing-potion-2.mp4` | Chatter after the quest is done (random) | Don't touch the green bottle, young adventurer. Or the purple one. Or, really, any of them. | 7 | P3 Polish |
| `done-revealing-potion-3.mp4` | Chatter after the quest is done (random) | Donobaris borrowed my best cauldron in 1612. I'm still waiting. | 5 | P3 Polish |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/hollow-portrait/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (A huge animated portrait inside the Hollow Keep) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |
| `locked-lost-king.mp4` | Child doesn't have 3 pieces yet | Leave this place, little one. Only those who carry three pieces of the Compass may hear my story. | 8 | P2 Opening |
| `offer-lost-king.mp4` | Gives the quest "The Lost King" | The portrait's eyes open slowly. 'You carry pieces of the Compass... Yes. I took its heart. I am the one they call the Hollow King. But I am not your enemy, young adventurer. Once, I had a kingdom, and a daughter, and then one night they simply... vanished. Find the things I left behind in this Keep: my letter, the music box, the little crown. Then you will understand.' | 29 | P2 Opening |
| `incomplete-lost-king.mp4` | Child comes back before finding everything | There are still memories hidden in this Keep. Please... keep looking. | 5 | P2 Opening |
| `complete-lost-king.mp4` | Quest complete (the big celebration) | 'Rosalind's crown. Her music box. My letter, telling her I would always find her.' The King's eyes shine. 'Now you know why I took the Everstone. Not to break your world. Only to find my way home. Take the Bronze Case, young adventurer. Bring the Compass back together, and I will meet you in Donobaris's Tower.' | 23 | P2 Opening |
| `done-lost-king-1.mp4` | Chatter after the quest is done (random) | 'Rosalind loved stories about brave children. She would have loved you, young adventurer.' | 6 | P3 Polish |
| `done-lost-king-2.mp4` | Chatter after the quest is done (random) | 'Donobaris and I were friends once. Before. I hope we will be again.' | 6 | P3 Polish |
| `done-lost-king-3.mp4` | Chatter after the quest is done (random) | 'The Compass points to things that are lost. I have been lost a very long time.' | 7 | P3 Polish |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/tavern-portrait/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (Over the fireplace in The Wandering Wizard tavern) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |
| `offer-secret-recipe.mp4` | Gives the quest "The Secret Recipe" | The portrait winks. 'Psst, young adventurer! It's me, Donobaris, well, my portrait. The innkeeper has been waiting six hundred years for me to pay my bill. If you can find the three secret ingredients of my favorite donut hidden in this tavern (the honey, the cinnamon and the star-sugar), I'll finally be able to pay her in recipes!' | 24 | P2 Opening |
| `incomplete-secret-recipe.mp4` | Child comes back before finding everything | Still missing some secret ingredients! Keep sniffing around. Follow your nose. | 5 | P2 Opening |
| `complete-secret-recipe.mp4` | Quest complete (the big celebration) | 'You found them all! The secret recipe is complete!' The portrait beams. 'Show your wand at the counter, young adventurer. There's a Dragon's Gold Donut waiting for you. My treat. Well... the innkeeper's treat. Put it on my tab.' | 17 | P2 Opening |
| `done-secret-recipe-1.mp4` | Chatter after the quest is done (random) | 'I've been hanging here so long, I've forgotten what my legs look like.' | 6 | P3 Polish |
| `done-secret-recipe-2.mp4` | Chatter after the quest is done (random) | 'The innkeeper says I now owe her six hundred years AND one donut. Fair.' | 7 | P3 Polish |
| `done-secret-recipe-3.mp4` | Chatter after the quest is done (random) | 'If you see a goblin offering sandwiches in here, young adventurer, run.' | 6 | P3 Polish |
| `unknown.mp4` | An unregistered wand is tapped | This item hasn't been linked to an adventurer yet. Visit The Wandmaker's Workshop and the Wandmaker will set you up! | 9 | P3 Polish |

## media/compass/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (Five-foot illuminated Compass at the top of Donobaris's Tower) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |
| `locked.mp4` | Child arrives without all six pieces | Not yet, young adventurer. The Compass needs all six of its pieces. But soon. Very soon. | 7 | P2 Opening |
| `finale.mp4` | THE ENDING: the Compass is restored and the child is named Guardian | The Compass comes alive! Its rings spin and blaze with light, and the Hollow King steps out of the shadows. 'I believe this belongs to you,' he says, and places the Everstone in the Compass's heart. Donobaris raises his staff: 'young adventurer, by the light of the Compass of Evermore, I name you a Guardian of Evermore!' And then... the needle swings around, pointing somewhere strange. 'That's peculiar. There aren't supposed to be any kingdoms beyond the Northern Sea.' He looks at you. 'I suppose we'll have to find out, won't we?' THE ADVENTURE WILL CONTINUE. | 39 | P2 Opening |
| `repeat.mp4` | A Guardian taps the Compass again | The Compass of Evermore glows, whole again. Its needle still points beyond the Northern Sea. Welcome back, Guardian young adventurer. Chapter II is coming. | 11 | P3 Polish |

## media/donobaris-study/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (The opening room: bookshelves, fireplace, a big screen disguised as an enchanted window) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P1 Pilot |

## media/mirror-elderwood/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (Two-way mirror on a tree in Elderwood Forest) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |

## media/mirror-keep/

| File | Plays when | Say this | ~sec | Priority |
|---|---|---|---|---|
| `idle.mp4` | Loops while nobody is tapping (Cracked mirror near the Hollow Keep) | No speech. Subtle movement that loops seamlessly: breathing, blinking, leaves, candlelight. | loop | P2 Opening |

## Glowing objects (no video)

The mushrooms, coins, eggs, stones, jars and other objects have no screen. In the building they play a **sound** with their light effect, through an optional small speaker in the prop. You need one set of sound effects, which can be themed per realm later:

| Sound | When |
|---|---|
| `found` | A new object is found (bright chime) |
| `celebrate` | The last object of a quest is found (short fanfare) |
| `already` | Tapping something already found (soft twinkle) |
| `wrong` | Wrong order in a puzzle (comedic "bwomp", never scary) |
| `idle` / `locked` | Tapped before getting the quest (curious shimmer) |
