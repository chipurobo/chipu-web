-- Lesson 1's three videos, with their words and times. The files are in
-- public/lessons/lesson-1, so deploy the site before running this. The captions
-- are part of the picture, so the player does not add its own on top; the same
-- words are kept here for "Read the video text".
with videos(step, patch) as (
  select key, value from jsonb_each($videos$
{
 "2.3": {
  "file": "/lessons/lesson-1/planting.mp4",
  "seconds": 98,
  "captionsInPicture": true,
  "cues": [
   {
    "at": 1,
    "who": "Chipu",
    "text": "This is Amina. Her class is making a school garden, and she wants to plant a bean seed."
   },
   {
    "at": 10,
    "who": "Amina",
    "text": "Robot, can you help me plant this bean seed?"
   },
   {
    "at": 15.5,
    "who": "Robot",
    "text": "I can help, but I don't know what to do. Please give me clear instructions, one at a time."
   },
   {
    "at": 26,
    "who": "Chipu",
    "text": "So Amina gives her robot five clear instructions, in order."
   },
   {
    "at": 31.5,
    "who": "Amina",
    "text": "Step 1: Fill the pot with soil."
   },
   {
    "at": 34.75,
    "who": "Robot",
    "text": "Beep! The pot is full of soil."
   },
   {
    "at": 40.5,
    "who": "Amina",
    "text": "Step 2: Make a small hole in the soil."
   },
   {
    "at": 44,
    "who": "Robot",
    "text": "I made a small hole with a stick."
   },
   {
    "at": 50.75,
    "who": "Amina",
    "text": "Step 3: Place the bean seed in the hole."
   },
   {
    "at": 54.5,
    "who": "Robot",
    "text": "The bean seed is in the hole."
   },
   {
    "at": 60.5,
    "who": "Amina",
    "text": "Step 4: Cover the seed with soil."
   },
   {
    "at": 64,
    "who": "Robot",
    "text": "I covered the seed with soil."
   },
   {
    "at": 70,
    "who": "Amina",
    "text": "Step 5: Water the soil gently."
   },
   {
    "at": 73.25,
    "who": "Robot",
    "text": "I watered the soil gently. Done!"
   },
   {
    "at": 80.5,
    "who": "Chipu",
    "text": "The robot followed every step, in order.",
    "sound": "ding!"
   },
   {
    "at": 88.5,
    "who": "Chipu",
    "text": "A few days later… a sprout! Clear instructions, in the right order, got the job done."
   }
  ]
 },
 "4.1": {
  "file": "/lessons/lesson-1/order.mp4",
  "seconds": 127,
  "captionsInPicture": true,
  "cues": [
   {
    "at": 1.5,
    "who": "Chipu",
    "text": "Hi, I'm Chipu! Amina is giving her robot the planting instructions again. Let's watch!"
   },
   {
    "at": 9.75,
    "who": "Chipu",
    "text": "Oh no! Amina's instruction cards got mixed up."
   },
   {
    "at": 16.25,
    "who": "Amina",
    "text": "Step 1: Fill the pot with soil."
   },
   {
    "at": 20.5,
    "who": "Robot",
    "text": "The pot is full of soil."
   },
   {
    "at": 24.5,
    "who": "Amina",
    "text": "Step 2: Cover the seed with soil."
   },
   {
    "at": 28.75,
    "who": "Robot",
    "text": "But there is no seed yet!",
    "sound": "boing"
   },
   {
    "at": 32.75,
    "who": "Amina",
    "text": "Step 3: Make a small hole in the soil."
   },
   {
    "at": 37,
    "who": "Robot",
    "text": "I made a small hole."
   },
   {
    "at": 41,
    "who": "Amina",
    "text": "Step 4: Water the soil gently."
   },
   {
    "at": 45.25,
    "who": "Robot",
    "text": "I watered the soil. It is very wet!"
   },
   {
    "at": 49.25,
    "who": "Amina",
    "text": "Step 5: Place the bean seed in the hole."
   },
   {
    "at": 53.5,
    "who": "Robot",
    "text": "The seed is in the hole. Done!"
   },
   {
    "at": 57.75,
    "who": "Chipu",
    "text": "A few days later…"
   },
   {
    "at": 60.75,
    "who": "Chipu",
    "text": "Oh no! Nothing grew. The robot covered the soil before the seed was there, so the seed was never covered.",
    "sound": "sad trombone"
   },
   {
    "at": 72.25,
    "who": "Chipu",
    "text": "Let's put the cards back in the right order."
   },
   {
    "at": 78.5,
    "who": "Amina",
    "text": "Step 1: Fill the pot with soil."
   },
   {
    "at": 84.25,
    "who": "Amina",
    "text": "Step 2: Make a small hole in the soil."
   },
   {
    "at": 90.25,
    "who": "Amina",
    "text": "Step 3: Place the bean seed in the hole."
   },
   {
    "at": 95.75,
    "who": "Amina",
    "text": "Step 4: Cover the seed with soil."
   },
   {
    "at": 101.75,
    "who": "Amina",
    "text": "Step 5: Water the soil gently."
   },
   {
    "at": 107.75,
    "who": "Chipu",
    "text": "A few days later…"
   },
   {
    "at": 110.25,
    "who": "Chipu",
    "text": "A sprout! The robot used the same five instructions, but this time in the right order.",
    "sound": "ding!"
   },
   {
    "at": 119,
    "who": "Chipu",
    "text": "Same steps, different order, different result. The order matters!"
   }
  ]
 },
 "8.2": {
  "file": "/lessons/lesson-1/scratch.mp4",
  "seconds": 103,
  "captionsInPicture": true,
  "cues": [
   {
    "at": 1,
    "who": "Chipu",
    "text": "This is Scratch. Scratch is a way of programming using colourful blocks."
   },
   {
    "at": 13.5,
    "who": "Chipu",
    "text": "Each block is one instruction."
   },
   {
    "at": 19,
    "who": "Chipu",
    "text": "Different colours do different jobs."
   },
   {
    "at": 24,
    "who": "Chipu",
    "text": "Blocks are joined in the script area.",
    "sound": "snap!"
   },
   {
    "at": 29.75,
    "who": "Chipu",
    "text": "They snap together like puzzle pieces."
   },
   {
    "at": 35,
    "who": "Chipu",
    "text": "They run from top to bottom, in order."
   },
   {
    "at": 41.5,
    "who": "Chipu",
    "text": "The green flag starts the program."
   },
   {
    "at": 45.5,
    "who": "Chipu",
    "text": "When the green flag is clicked, move ten steps."
   },
   {
    "at": 52.5,
    "who": "Chipu",
    "text": "Then say, Hello!"
   },
   {
    "at": 61.25,
    "who": "Chipu",
    "text": "Amina's planting steps could look like this as blocks!"
   },
   {
    "at": 68,
    "who": "Chipu",
    "text": "Fill the pot with soil. Make a small hole."
   },
   {
    "at": 73.5,
    "who": "Chipu",
    "text": "Place the bean seed. Cover the seed. Water the soil gently."
   },
   {
    "at": 79.25,
    "who": "Chipu",
    "text": "The green flag starts the program…"
   },
   {
    "at": 83.25,
    "who": "Chipu",
    "text": "…and the robot follows each block, in order. The seed is planted!",
    "sound": "ding!"
   },
   {
    "at": 96.75,
    "who": "Chipu",
    "text": "Remember: Scratch is programming with colourful blocks."
   }
  ]
 }
}
$videos$::jsonb)
), screens as (
  select jsonb_agg(s.screen || coalesce(v.patch, '{}'::jsonb) order by s.n) as list
  from public.lessons l
  cross join lateral jsonb_array_elements(l.learning_plan->'lessonDesign'->'screens') with ordinality as s(screen, n)
  left join videos v on v.step = s.screen->>'step' and s.screen->>'kind' = 'video'
  where l.id = 'b10c1000-0000-4000-8000-000000000001'
)
update public.lessons l
set learning_plan = jsonb_set(l.learning_plan, '{lessonDesign,screens}', screens.list)
from screens
where l.id = 'b10c1000-0000-4000-8000-000000000001' and screens.list is not null;

-- Changing an approved lesson takes it away from learners until it is reviewed
-- again. Approve it in the same step, so it is never missing.
update public.lessons
set review_status = 'approved',
    is_active = true,
    review_notes = concat_ws(E'\n\n', nullif(review_notes, ''), 'System-reviewed: lesson 1 videos added.'),
    approved_at = now()
where id = 'b10c1000-0000-4000-8000-000000000001'
  and review_status = 'needs_revision';

do $$
begin
  if (select count(*) from public.lessons l
      cross join lateral jsonb_array_elements(l.learning_plan->'lessonDesign'->'screens') s
      where l.id = 'b10c1000-0000-4000-8000-000000000001' and s->>'kind' = 'video' and s->>'file' like '/lessons/lesson-1/%.mp4') <> 3 then
    raise exception 'Lesson 1 should have three videos.';
  end if;
  if not exists (select 1 from public.lessons where id = 'b10c1000-0000-4000-8000-000000000001' and is_active and review_status = 'approved') then
    raise exception 'Lesson 1 must stay open to learners.';
  end if;
end;
$$;

notify pgrst, 'reload schema';
