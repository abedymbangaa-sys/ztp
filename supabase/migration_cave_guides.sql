-- ============================================================================
-- Cave content cluster (GSC-driven)
-- Created: 2026-12-07
--
-- Why these pages:
--   Search Console (3 months) shows cave queries on page 1/2 with 0 clicks:
--     "maalum cave"          228 impressions, position 14.6, 0 clicks
--     "maalum cave zanzibar" 137 impressions, position 10.4, 0 clicks
--     "kuza cave"            152 impressions, position 25.3, 2 clicks
--   Those impressions land on thin listing pages. A real guide with the
--   answer above the fold can convert that existing demand.
--
-- Also updates the itinerary guide title/excerpt:
--     "zanzibar itinerary 3 days" 223 impressions, position 6.0, 0 clicks
--   Ranking is already good - the old title ("How to Plan 3, 5 or 7 Days")
--   reads like advice, not an itinerary, so nobody clicks.
--
-- Idempotent: deletes only these slugs before re-inserting.
-- Plain-text content (the guide renderer uses whitespace-pre-wrap, not HTML).
-- No prices or opening hours are stated as fact because they change; the
-- pages explain how entry works and tell the reader to confirm locally.
-- ============================================================================

begin;

delete from public.blog_posts
where slug in (
  'maalum-cave-zanzibar',
  'kuza-cave-zanzibar',
  'caves-in-zanzibar'
);

insert into public.blog_posts
  (id, slug, title, excerpt, content, cover_image, status, language, post_type, related_area, created_at)
values
(
  gen_random_uuid(),
  'maalum-cave-zanzibar',
  $t1$Maalum Cave Zanzibar: Visitor Guide, Entry & Tips$t1$,
  $e1$What Maalum Cave near Paje is really like, how to get there, the best time to visit, what to bring, and how to combine it with a beach day.$e1$,
  $c1$Maalum Cave is a small, privately run limestone cave a short drive inland from Paje, on Zanzibar's south-east coast. "Maalum" means "special" in Swahili, and the name fits: wooden steps lead down into a hidden chamber where a clear natural pool sits under an opening in the cave roof. It is one of the easiest caves to visit on the island, and it pairs naturally with a Paje beach day.

What it is actually like:

- You walk down wooden steps into a single large chamber, not a long tunnel system. The visit is short and calm rather than a big expedition.
- The pool is fresh water, cool and clear, and generally calm enough to swim in.
- Light comes in through the opening above, which is what makes the cave photogenic in the late morning and around midday.
- Snorkelling gear is usually available on site so you can look around the pool without bringing your own.
- Numbers are deliberately kept low, so it rarely feels crowded - especially if you arrive early.

Entry and what it costs:

Entry is paid at the gate and goes toward running and maintaining the site. Rates are set locally and can change, so treat any figure you see online as a guide rather than a promise and confirm the current price with the gate or your hotel before you set off. Bring cash in small notes; card payments are not reliable at small sites like this.

How to get there:

- From Paje: a short tuk-tuk or taxi ride inland. Most drivers in Paje know it by name, and the trip is quick enough to do between beach hours.
- From Jambiani or Bwejuu: easy by taxi or tuk-tuk, roughly 15 to 30 minutes depending on your exact hotel.
- From Stone Town or the north: it is a longer drive across the island. Treat it as a half-day trip and combine it with Paje or Jambiani rather than going back and forth.
- If you are driving yourself, download the map offline first. Signal inland is patchy.

Best time to visit:

- Early morning is the quietest and coolest. Midday gives the strongest light in the cave but is also when day tours tend to arrive.
- Zanzibar's east coast is tidal, but this is an inland freshwater pool, so the ocean tide does not decide whether you can swim.
- After heavy rain the water can be less clear for a day or two. If clarity matters to you, ask at your hotel how it has looked recently.

What to bring:

- Swimwear and a towel.
- Water shoes or sandals with grip - the steps and rocks can be slippery.
- Cash for entry and a tip if you want to thank the guides.
- A dry bag or waterproof phone case.
- Drinking water. It is hot and humid down there.

Good to know:

- It is a natural site, not a theme park: no lockers, limited changing space, and simple facilities.
- The steps make it unsuitable for wheelchairs or anyone who struggles with stairs.
- Do not jump or dive head-first. Depth varies and the bottom is rock.
- Keep voices low and avoid touching the rock formations. Other visitors come for the calm.
- Combine it with Paje beach, a kite-surfing lesson, or lunch in the village. Half a day is plenty for the cave itself.

Who it suits: couples, families with older children, photographers, and anyone who wants a short, memorable stop that is not another beach. If you want a bigger cave with a cultural programme, Kuza Cave in Jambiani is the better fit.

Browse our caves listings to see Maalum Cave and the other caves we cover, then plan it into a Paje day.$c1$,
  'https://phctpwswosfwjmxhidyq.supabase.co/storage/v1/object/public/listing-photos/1791059414802-uxk5v9.jpg',
  'published', 'en', 'guide', 'east', now()
),
(
  gen_random_uuid(),
  'kuza-cave-zanzibar',
  $t2$Kuza Cave Zanzibar: Jambiani's Sacred Spring Guide$t2$,
  $e2$Kuza Cave in Jambiani: the turquoise spring, the community story, what the visit involves, and how to plan it around a beach day.$e2$,
  $c2$Kuza Cave sits in Jambiani on Zanzibar's south-east coast, a short walk from the village and the beach. Locals also call it Panga na Maji - "the cave with water". Rainwater dissolving through limestone over hundreds of thousands of years carved out a round sinkhole roughly 50 metres across, with a pool of clear turquoise fresh water at the bottom. It is run as a community social enterprise, so the visit is as much about the people and the story as the swim.

Why it is different from other caves:

- The setting is a near-perfect circular opening in the rock, with the pool catching the light below.
- It is a freshwater spring, not seawater, so the ocean tide does not decide whether you can swim.
- The visit usually includes local guides, and often Swahili drumming and storytelling. The cave has long been treated as sacred ground by the people of Jambiani.
- Money from entry supports the community rather than a private operator.

Entry and what it costs:

Entry is paid on arrival and goes to the community project. Rates are set locally and can change, so confirm the current price at the gate or through your hotel before you go. Bring cash in small notes. If drumming or a guided story session is part of your visit, a tip for the performers is appreciated but should never be demanded.

How to get there:

- From Jambiani: many hotels are within walking distance or a very short tuk-tuk ride. Ask your hotel for the exact path - the entrance is not always obvious from the road.
- From Paje or Bwejuu: a short taxi or tuk-tuk ride south along the coast.
- From Stone Town: roughly one and a half to two hours by road. Make it part of an east-coast day rather than a quick stop.

What the visit involves:

- A short walk from the entrance to the cave, then steps down to the water.
- Time to swim and float in the pool. It is cool, calm and very clear on a good day.
- A guide explaining the geology and the local history.
- Often a drumming and storytelling session - one of the most memorable parts for visitors.

Best time to visit:

- Morning is cooler and quieter. Late morning gives good light in the cave.
- Avoid arriving at the same time as a large group if you want the cave calm. Your hotel can usually tell you when tour groups tend to come.
- After heavy rain the water can be murky for a day or two. Ask locally if clarity matters to you.

What to bring:

- Swimwear and a towel.
- Grippy sandals or water shoes for the steps.
- Cash for entry and tips.
- Drinking water.
- A dry bag for your phone.

Respectful visiting:

- This is a sacred site for the local community. Dress modestly, keep voices low, and follow your guide's instructions.
- Do not climb on the rock formations or remove anything from the cave.
- Ask before photographing people, especially during a cultural session.
- Do not dive head-first; depth and underwater features vary.

Who it suits: travellers who want culture with their swim, families, couples, and anyone staying in Jambiani or Paje. It is a natural half-day pairing with Jambiani beach, the seaweed farms, or a long lunch in the village.

Browse our caves listings for Kuza Cave and the other caves on the island, or start from our things-to-do page to build an east-coast day.$c2$,
  'https://phctpwswosfwjmxhidyq.supabase.co/storage/v1/object/public/listing-photos/1791059879868-kauex4.jpg',
  'published', 'en', 'guide', 'east', now()
),
(
  gen_random_uuid(),
  'caves-in-zanzibar',
  $t3$Caves in Zanzibar: Maalum, Kuza, Kiwengwa & Mangapwani$t3$,
  $e3$The main caves you can visit in Zanzibar, what each one is like, which suits swimmers, families or history lovers, and how to plan a visit.$e3$,
  $c3$Zanzibar's caves are not one attraction - they are four quite different places, and picking the wrong one for your trip is the most common mistake. Some are swimmable freshwater pools; one is a coral-rock formation; one is a sobering history site. Here is an honest comparison of the caves we cover.

1. Maalum Cave (near Paje, east coast)

A small, privately run limestone cave with a clear freshwater pool at the bottom of a short flight of wooden steps. Visits are limited to keep it calm, snorkelling gear is usually available, and the whole stop takes about an hour. Best for couples, photographers and families with older children. Pair it with Paje beach.

2. Kuza Cave (Jambiani, east coast)

A large round sinkhole with a turquoise freshwater pool, run as a community social enterprise. The visit usually includes local guides and often drumming and storytelling. It is a sacred site, so dress and behave respectfully. Best for travellers who want culture with their swim, and for families. Pair it with Jambiani beach.

3. Kiwengwa Caves (north-east coast)

Coral rock formations sculpted by erosion, with arched passages and open chambers rather than a swim. It is more of a walk-and-look visit. Best for anyone staying in Kiwengwa or Pongwe who wants a short break from the beach, and for travellers interested in geology.

4. Mangapwani Coral Cave (north of Stone Town)

About 20km north of Stone Town, this cave was once a source of fresh water and is historically linked to the slave trade period. Today you descend stone steps to a freshwater pool at the lowest point. It is a history stop rather than a swimming stop. Best combined with the nearby Mangapwani Slave Chamber and a north-coast drive.

How to choose:

- Want to swim in clear water: Maalum or Kuza.
- Want culture and a community story: Kuza.
- Want history: Mangapwani.
- Want geology and an easy walk: Kiwengwa.
- Travelling with young children: Kuza or Maalum, with close supervision on the steps.
- Short on time from Stone Town: Mangapwani is the closest.

Practical tips that apply to all of them:

- Entry fees are set locally and can change. Confirm the current price before you travel and carry cash in small notes.
- Wear grippy shoes. Steps and rocks are often wet.
- Do not dive head-first. Depth and underwater features vary between sites.
- Facilities are basic - expect simple changing areas and no lockers.
- After heavy rain, freshwater pools can be less clear for a day or two.
- Caves are cool and shaded, which makes them a good midday break from the beach.
- Never remove rock, coral or plants, and keep voices low.

How to fit caves into a Zanzibar trip:

- Staying in Paje, Jambiani or Bwejuu: do Maalum and Kuza on the same day or across two mornings, and keep the afternoons for the beach.
- Staying in Kiwengwa or Pongwe: add Kiwengwa Caves to a beach day.
- Staying in Stone Town or the north: Mangapwani works as a half-day history trip; the east-coast caves need a full day.

Browse our caves listings for contact details and directions to each one, then check our things-to-do page for what else is nearby.$c3$,
  'https://phctpwswosfwjmxhidyq.supabase.co/storage/v1/object/public/listing-photos/1791059879868-kauex4.jpg',
  'published', 'en', 'guide', 'east', now()
);

-- Title/excerpt fix for the itinerary guide. The page already ranks around
-- position 6 for "zanzibar itinerary 3 days" but gets 0 clicks because the
-- old title promised planning advice, not an itinerary.
update public.blog_posts
set
  title = '3 Days in Zanzibar: Day-by-Day Itinerary',
  excerpt = 'A realistic 3-day Zanzibar plan, day by day - plus how to stretch the same route to 5 or 7 days without rushing.'
where slug = 'zanzibar-itinerary-3-5-7-days';

commit;
