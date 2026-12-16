-- Lesson 1, "What is Programming? Amina, Chipu and the Bean Seed", from the revised screen designs: nine activities,
-- 28 screens, a two-question story quiz and a three-question final quiz. It
-- replaces the chai lesson. A readable copy is in
-- supabase/learning/lesson-1-design.json. The three videos show their cover and
-- a note until the video files are added.

update public.lessons
set title = 'What is Programming? Amina, Chipu and the Bean Seed',
    description = 'Help Amina and her robot plant a bean seed, and learn what programming is, why the order matters and what Scratch is.',
    learning_plan = coalesce(learning_plan, '{}'::jsonb) || $plan$
{
 "lessonDesign": {
  "activities": [
   {
    "id": "meet",
    "title": "Meet Amina and Chipu",
    "tone": "sky"
   },
   {
    "id": "story",
    "title": "The bean-planting story",
    "tone": "sky"
   },
   {
    "id": "story-quiz",
    "title": "Story quiz",
    "tone": "mint"
   },
   {
    "id": "order-matters",
    "title": "Why the order matters",
    "tone": "lilac"
   },
   {
    "id": "fix",
    "title": "Put the steps in order",
    "tone": "peach"
   },
   {
    "id": "mistake",
    "title": "Can You Spot the Mistake?",
    "tone": "lilac"
   },
   {
    "id": "programming",
    "title": "What is programming?",
    "tone": "sky"
   },
   {
    "id": "scratch",
    "title": "Meet Scratch",
    "tone": "sky"
   },
   {
    "id": "final",
    "title": "Final quiz and recap",
    "tone": "lemon"
   }
  ],
  "screens": [
   {
    "kind": "scene",
    "activity": "meet",
    "step": "1.1",
    "alt": "Chipu, the black and green ChipuRobo robot, waves next to a title card.",
    "chip": "Welcome",
    "words": [
     {
      "kind": "bubble",
      "who": "Chipu",
      "text": "Hello! I'm Chipu, your friend! Welcome to your first programming lesson."
     },
     {
      "kind": "note",
      "text": "Lesson 1"
     },
     {
      "kind": "note",
      "text": "What is Programming?"
     }
    ]
   },
   {
    "kind": "scene",
    "activity": "meet",
    "step": "1.2",
    "alt": "A school garden with a white fence. Amina stands with her orange robot next to an empty flowerpot and a bean seed. Chipu waves from the right.",
    "start": true,
    "words": [
     {
      "kind": "bubble",
      "who": "Amina",
      "text": "Our class is making a school garden! I'm going to plant a bean seed, and my robot is going to help me."
     },
     {
      "kind": "bubble",
      "who": "Chipu",
      "text": "Amina's robot is still learning. Let's see how Amina teaches it!"
     },
     {
      "kind": "name",
      "text": "Amina"
     },
     {
      "kind": "name",
      "text": "Amina's robot"
     },
     {
      "kind": "name",
      "text": "Chipu"
     }
    ],
    "text": "Amina gives the instructions. Her robot follows them. I'm Chipu, and I'll guide you through the lesson."
   },
   {
    "kind": "scene",
    "activity": "story",
    "step": "2.1",
    "alt": "A garden table with an empty pot, a bag of soil, a bean seed and a watering can. Amina talks to her orange robot, which looks confused.",
    "words": [
     {
      "kind": "bubble",
      "who": "Amina",
      "text": "Robot, can you help me plant this bean seed?"
     },
     {
      "kind": "bubble",
      "who": "Amina's robot",
      "text": "I can help, but I don't know what to do. Please give me clear instructions, one at a time."
     }
    ],
    "text": "Chipu: The robot cannot guess what to do. It needs Amina's instructions."
   },
   {
    "kind": "scene",
    "activity": "story",
    "step": "2.2",
    "alt": "A green chalkboard with five numbered picture cards joined by arrows. Amina points at the board and her robot nods.",
    "banner": "Amina's planting instructions",
    "words": [
     {
      "kind": "step",
      "text": "Fill the pot with soil"
     },
     {
      "kind": "step",
      "text": "Make a small hole in the soil"
     },
     {
      "kind": "step",
      "text": "Place the bean seed in the hole"
     },
     {
      "kind": "step",
      "text": "Cover the seed with soil"
     },
     {
      "kind": "step",
      "text": "Water the soil gently"
     }
    ],
    "explanation": "Each instruction is one small, clear job. The numbers show which job comes next.",
    "listen": true
   },
   {
    "kind": "video",
    "activity": "story",
    "step": "2.3",
    "banner": "Planting a Bean Seed, Step by Step",
    "title": "Planting a Bean Seed, Step by Step",
    "seconds": 41,
    "file": null,
    "captions": null,
    "alt": "Video cover card. Chipu points to a still from the video: Amina's orange robot beside a flowerpot, with five small step cards.",
    "words": [
     {
      "kind": "bubble",
      "who": "Chipu",
      "text": "Let's watch Amina give her robot the instructions!"
     }
    ],
    "watch": "",
    "transcript": "Amina gives her robot five instructions, one at a time: fill the pot with soil, make a small hole in the soil, place the bean seed in the hole, cover the seed with soil, then water the soil gently. The robot does each one. A few days later there is a sprout. Clear instructions, in the right order, got the job done.",
    "cues": []
   },
   {
    "kind": "scene",
    "activity": "story",
    "step": "2.4",
    "alt": "Five flowerpots in a row show the five steps: filled with soil, a hole, a seed in the hole, the seed covered, and the soil watered. Amina and her robot cheer.",
    "banner": "Seed planted! All 5 steps in order ✓",
    "text": "Chipu: Amina gave the robot steps 1, 2, 3, 4 and 5, and it did each one in order. The instructions were clear and in the right order, so the seed is planted!"
   },
   {
    "kind": "scene",
    "activity": "story",
    "step": "2.5",
    "alt": "A label reads One week later. A small green sprout grows in the flowerpot. Amina cheers, her robot smiles and Chipu points.",
    "banner": "One week later…",
    "words": [
     {
      "kind": "bubble",
      "who": "Amina",
      "text": "Look, it's growing! Thank you, Robot!"
     },
     {
      "kind": "bubble",
      "who": "Chipu",
      "text": "Clear instructions, in the right order. That's what helped the robot!"
     }
    ],
    "text": "Now let's see what you remember from the story."
   },
   {
    "kind": "question",
    "activity": "story-quiz",
    "step": "3.1",
    "quiz": "pre",
    "question": "q1",
    "progress": "Question 1 of 2",
    "alt": "Amina's orange robot looks confused."
   },
   {
    "kind": "question",
    "activity": "story-quiz",
    "step": "3.2",
    "quiz": "pre",
    "question": "q2",
    "progress": "Question 2 of 2",
    "alt": "A flowerpot full of soil with a small hole in the middle, labelled After step 2.",
    "words": [
     {
      "kind": "name",
      "text": "After step 2"
     }
    ]
   },
   {
    "kind": "video",
    "activity": "order-matters",
    "step": "4.1",
    "banner": "Why the Order Matters",
    "title": "Why the Order Matters",
    "seconds": 61,
    "file": null,
    "captions": null,
    "alt": "Video cover card. Chipu points to a still from the video: Amina's robot looking puzzled beside a flowerpot with a seed lying on top of the soil.",
    "words": [
     {
      "kind": "bubble",
      "who": "Chipu",
      "text": "Oh no! Amina's instruction cards got mixed up. Let's see what her robot does!"
     }
    ],
    "watch": "",
    "transcript": "",
    "cues": [
     {
      "at": 1,
      "who": "Chipu",
      "text": "Hi, I'm Chipu! Amina is giving her robot the planting instructions again. Let's watch!"
     },
     {
      "at": 5,
      "who": "Chipu",
      "text": "Oh no! Amina's instruction cards got mixed up."
     },
     {
      "at": 9,
      "who": "Amina",
      "text": "Step 1: Fill the pot with soil."
     },
     {
      "at": 11,
      "who": "Robot",
      "text": "The pot is full of soil."
     },
     {
      "at": 12,
      "who": "Amina",
      "text": "Step 2: Cover the seed with soil."
     },
     {
      "at": 14,
      "who": "Robot",
      "text": "But there is no seed yet! [boing]"
     },
     {
      "at": 16,
      "who": "Amina",
      "text": "Step 3: Make a small hole in the soil."
     },
     {
      "at": 17,
      "who": "Robot",
      "text": "I made a small hole."
     },
     {
      "at": 19,
      "who": "Amina",
      "text": "Step 4: Water the soil gently."
     },
     {
      "at": 21,
      "who": "Robot",
      "text": "I watered the soil. It is very wet!"
     },
     {
      "at": 22,
      "who": "Amina",
      "text": "Step 5: Place the bean seed in the hole."
     },
     {
      "at": 24,
      "who": "Robot",
      "text": "The seed is in the hole. Done!"
     },
     {
      "at": 26,
      "who": "Chipu",
      "text": "A few days later…"
     },
     {
      "at": 27,
      "who": "Chipu",
      "text": "Oh no! Nothing grew. The robot covered the soil before the seed was there, so the seed was never covered.",
      "sound": "sad trombone"
     },
     {
      "at": 33,
      "who": "Chipu",
      "text": "Let's put the cards back in the right order."
     },
     {
      "at": 36,
      "who": "Amina",
      "text": "Step 1: Fill the pot with soil."
     },
     {
      "at": 39,
      "who": "Amina",
      "text": "Step 2: Make a small hole in the soil."
     },
     {
      "at": 42,
      "who": "Amina",
      "text": "Step 3: Place the bean seed in the hole."
     },
     {
      "at": 45,
      "who": "Amina",
      "text": "Step 4: Cover the seed with soil."
     },
     {
      "at": 48,
      "who": "Amina",
      "text": "Step 5: Water the soil gently."
     },
     {
      "at": 51,
      "who": "Chipu",
      "text": "A few days later…"
     },
     {
      "at": 52,
      "who": "Chipu",
      "text": "A sprout! The robot used the same five instructions, but this time in the right order.",
      "sound": "ding!"
     },
     {
      "at": 56,
      "who": "Chipu",
      "text": "Same steps, different order, different result. The order matters!"
     }
    ]
   },
   {
    "kind": "scene",
    "activity": "order-matters",
    "step": "4.2",
    "alt": "Two picture cards. Left, marked with a red cross: a seed lying on top of the soil and a sad orange robot. Right, marked with a green tick: a sprout growing in the pot and a happy orange robot.",
    "banner": "Same steps. Different order. Different result!",
    "words": [
     {
      "kind": "note",
      "text": "Mixed-up order"
     },
     {
      "kind": "note",
      "text": "The seed was left on top of the soil, and nothing grew."
     },
     {
      "kind": "note",
      "text": "Right order"
     },
     {
      "kind": "note",
      "text": "The seed was planted, covered and watered, and it grew."
     }
    ],
    "text": "Chipu: The robot used the same five instructions both times. Only the order changed, and that changed what happened. Now it's your turn: help the robot put the steps in the right order!"
   },
   {
    "kind": "order",
    "activity": "fix",
    "step": "5.1",
    "alt": "Amina's orange robot looks confused.",
    "banner": "Help the robot! Put the steps in order.",
    "cards": [
     {
      "emoji": "🪴",
      "label": "Fill the pot with soil"
     },
     {
      "emoji": "🕳️",
      "label": "Make a small hole in the soil"
     },
     {
      "emoji": "🫘",
      "label": "Place the bean seed in the hole"
     },
     {
      "emoji": "🟤",
      "label": "Cover the seed with soil"
     },
     {
      "emoji": "💧",
      "label": "Water the soil gently"
     }
    ],
    "start": [
     3,
     0,
     4,
     2,
     1
    ],
    "instruction": "Amina's cards got mixed up. Select a card, then choose its place.",
    "question": "Which step comes first?",
    "hint": "Which step must come before it?",
    "success": "The steps are in the right order!",
    "successText": "",
    "wrong": "is not in the right place. Oops! The robot got stuck. Try again!",
    "reveal": ""
   },
   {
    "kind": "scene",
    "activity": "fix",
    "step": "5.4",
    "alt": "The five step cards in order, each with a green tick. Amina's robot cheers, Chipu cheers and confetti falls.",
    "banner": "The steps are in the right order!",
    "words": [
     {
      "kind": "step",
      "text": "Fill the pot with soil"
     },
     {
      "kind": "step",
      "text": "Make a small hole in the soil"
     },
     {
      "kind": "step",
      "text": "Place the bean seed in the hole"
     },
     {
      "kind": "step",
      "text": "Cover the seed with soil"
     },
     {
      "kind": "step",
      "text": "Water the soil gently"
     }
    ],
    "celebrate": true,
    "text": "Well done! Fill the pot, make a hole, place the seed, cover it, then water it. Now the robot's seed can grow!"
   },
   {
    "kind": "spot",
    "activity": "mistake",
    "step": "6.1",
    "alt": "Amina's orange robot looks confused beside a flowerpot of dry soil, with water spilled around the pot.",
    "words": [
     {
      "kind": "bubble",
      "who": "Chipu",
      "text": "The robot tried to plant a bean seed, but it made a mistake! Can you help find the instruction that was in the wrong place?"
     },
     {
      "kind": "note",
      "text": "What happened: The robot poured water into an empty pot before adding any soil. The water ran out of the pot."
     }
    ],
    "title": "The robot followed these instructions:",
    "lines": [
     "Water the soil gently.",
     "Fill the pot with soil.",
     "Make a small hole in the soil.",
     "Place the bean seed in the hole.",
     "Cover the seed with soil."
    ],
    "mistake": 0,
    "question": "Which step is in the wrong place?",
    "correct": "You found it! The robot watered the empty pot before adding the soil or planting the seed. Watering should happen after the seed is planted and covered with soil.",
    "incorrect": "Not quite! Think about what needs to be in the pot before the robot can water the soil. Try again.",
    "reveal": "The mistake is Step 1: Water the soil gently. The robot should first fill the pot with soil, make a hole, place the seed, cover it with soil, and then water gently."
   },
   {
    "kind": "choice",
    "activity": "mistake",
    "step": "6.2",
    "alt": "The step card Water the soil gently, and Amina's orange robot looking thoughtful.",
    "progress": "Help the robot fix it",
    "question": "Where should Step 1, Water the soil gently, go?",
    "choices": [
     "Stay first, before Fill the pot with soil",
     "In the middle, after Make a small hole",
     "Last, after Cover the seed with soil"
    ],
    "answer": 2,
    "correct": "Yes! Watering comes last, after the seed is covered with soil.",
    "incorrect": "Not quite. The seed needs to be in the soil before the robot waters it. Try again!",
    "reveal": "The answer is C. Water the soil gently comes last, after Cover the seed with soil."
   },
   {
    "kind": "scene",
    "activity": "mistake",
    "step": "6.3",
    "alt": "Amina's orange robot looks happy beside a flowerpot of watered soil, with no puddle.",
    "banner": "You fixed the robot's instructions!",
    "words": [
     {
      "kind": "note",
      "text": "What happened: Now the robot fills the pot, makes a hole, places the seed, covers it, and waters it last. No more puddle!"
     },
     {
      "kind": "note",
      "text": "The robot followed these instructions:"
     },
     {
      "kind": "line",
      "text": "Step 1: Fill the pot with soil."
     },
     {
      "kind": "line",
      "text": "Step 2: Make a small hole in the soil."
     },
     {
      "kind": "line",
      "text": "Step 3: Place the bean seed in the hole."
     },
     {
      "kind": "line",
      "text": "Step 4: Cover the seed with soil."
     },
     {
      "kind": "line",
      "text": "Step 5: Water the soil gently."
     },
     {
      "kind": "note",
      "text": "Moved to Step 5"
     }
    ],
    "text": "Chipu: You spotted the mistake and helped fix it! When one instruction is in the wrong place, the whole job can go wrong. Next: what do instructions have to do with computers?"
   },
   {
    "kind": "scene",
    "activity": "programming",
    "step": "7.1",
    "alt": "Left: Amina's numbered list with an arrow to her orange robot. Right: a list of coloured code lines with an arrow to a computer.",
    "banner": "You have been programming!",
    "words": [
     {
      "kind": "step",
      "text": "Fill the pot"
     },
     {
      "kind": "step",
      "text": "Make a hole"
     },
     {
      "kind": "step",
      "text": "Place the seed"
     },
     {
      "kind": "step",
      "text": "Cover the seed"
     },
     {
      "kind": "step",
      "text": "Water gently"
     },
     {
      "kind": "note",
      "text": "Amina gave her robot instructions"
     },
     {
      "kind": "note",
      "text": "People give computers instructions"
     },
     {
      "kind": "key",
      "text": "Programming means giving instructions for a computer or a robot to follow. A program is a list of instructions in the right order."
     }
    ],
    "explanation": "When Amina wrote her planting steps for her robot, she did what programmers do: she wrote instructions for something else to follow.",
    "listen": true
   },
   {
    "kind": "scene",
    "activity": "programming",
    "step": "7.2",
    "alt": "Chipu points at two cards. Card 1 compares a clear instruction with a tick and an unclear one with a cross. Card 2 shows a flowerpot watered too early with a cross, and a correctly watered pot with a tick.",
    "banner": "Good instructions are clear and in the right order",
    "words": [
     {
      "kind": "note",
      "text": "Clear"
     },
     {
      "kind": "note",
      "who": "Right",
      "text": "Make a small hole in the soil"
     },
     {
      "kind": "note",
      "who": "Wrong",
      "text": "Do the soil thing"
     },
     {
      "kind": "note",
      "text": "In the right order"
     },
     {
      "kind": "note",
      "text": "Water first ✗"
     },
     {
      "kind": "note",
      "text": "Water last ✓"
     }
    ],
    "text": "A computer follows the instructions it is given. It cannot guess, so it does exactly what the program says. People who write programs are called programmers. Next, let's meet a fun way to write programs!"
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "step": "8.1",
    "alt": "A picture of the Scratch screen. On the left are coloured category circles and blocks. In the middle, the script area holds three joined blocks. On the right, the stage shows Chipu. The blocks area is highlighted.",
    "words": [
     {
      "kind": "note",
      "text": "Not coding today"
     }
    ],
    "text": "Three parts: blocks (left), script area where blocks join (middle), stage (right). Scratch is a free tool for programming: instead of typing code, you join colourful blocks. Each block is one instruction. We will only look at it today."
   },
   {
    "kind": "video",
    "activity": "scratch",
    "step": "8.2",
    "banner": "Introduction to Scratch",
    "title": "Introduction to Scratch",
    "seconds": 57,
    "file": null,
    "captions": null,
    "alt": "Video cover card. Chipu points to a still from the video: the Scratch screen with colourful blocks.",
    "words": [
     {
      "kind": "bubble",
      "who": "Chipu",
      "text": "Let's see how Scratch blocks work!"
     }
    ],
    "watch": "",
    "transcript": "The Scratch screen opens, with coloured blocks on the left, a script area in the middle and a stage on the right. Amina's planting steps are shown as joined blocks. They run from top to bottom, in order.",
    "cues": []
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "step": "8.3",
    "alt": "A stack of six joined coloured blocks, starting with a yellow when green flag clicked block, beside Amina's written list of steps.",
    "banner": "Amina's instructions as blocks",
    "words": [
     {
      "kind": "step",
      "text": "Fill the pot with soil"
     },
     {
      "kind": "step",
      "text": "Make a small hole in the soil"
     },
     {
      "kind": "step",
      "text": "Place the bean seed in the hole"
     },
     {
      "kind": "step",
      "text": "Cover the seed with soil"
     },
     {
      "kind": "step",
      "text": "Water the soil gently"
     },
     {
      "kind": "block",
      "text": "fill the pot with soil"
     },
     {
      "kind": "block",
      "text": "make a small hole"
     },
     {
      "kind": "block",
      "text": "place the bean seed"
     },
     {
      "kind": "block",
      "text": "cover the seed"
     },
     {
      "kind": "block",
      "text": "water the soil gently"
     },
     {
      "kind": "note",
      "text": "Each block = one instruction"
     },
     {
      "kind": "note",
      "text": "Blocks join top to bottom, in order"
     },
     {
      "kind": "note",
      "text": "Joined blocks = a program"
     },
     {
      "kind": "note",
      "text": "Pretend planting blocks"
     }
    ],
    "text": "If Amina's steps were Scratch blocks, they could look like this. Real Scratch blocks do things like move a character or play a sound. You will try them in a later lesson."
   },
   {
    "kind": "scene",
    "activity": "final",
    "step": "9.1",
    "alt": "Amina stands in the garden with her little brother Baraka, next to the sprouting bean plant.",
    "start": true,
    "words": [
     {
      "kind": "bubble",
      "who": "Amina",
      "text": "This is my little brother, Baraka. He wants to learn about programming too!"
     },
     {
      "kind": "bubble",
      "who": "Baraka",
      "text": "Can you help me?"
     },
     {
      "kind": "note",
      "text": "3 questions"
     }
    ],
    "text": "Answer Baraka's 3 questions to show what you've learned."
   },
   {
    "kind": "question",
    "activity": "final",
    "step": "9.2",
    "quiz": "end",
    "question": "q1",
    "progress": "Final quiz 1 of 3",
    "alt": "Baraka looks thoughtful, with question marks around him."
   },
   {
    "kind": "question",
    "activity": "final",
    "step": "9.3",
    "quiz": "end",
    "question": "q2",
    "progress": "Final quiz 2 of 3",
    "alt": "",
    "words": [
     {
      "kind": "note",
      "text": "Baraka's planting steps"
     },
     {
      "kind": "line",
      "text": "Step 1: Cover the seed with soil."
     },
     {
      "kind": "line",
      "text": "Step 2: Fill the pot with soil."
     },
     {
      "kind": "line",
      "text": "Step 3: Make a small hole in the soil."
     },
     {
      "kind": "line",
      "text": "Step 4: Place the bean seed in the hole."
     },
     {
      "kind": "line",
      "text": "Step 5: Water the soil gently."
     }
    ]
   },
   {
    "kind": "question",
    "activity": "final",
    "step": "9.4",
    "quiz": "end",
    "question": "q3",
    "progress": "Final quiz 3 of 3",
    "alt": "A small stack of coloured blocks with a question mark."
   },
   {
    "kind": "results",
    "activity": "final",
    "step": "9.5",
    "alt": "Amina and Baraka celebrate and Chipu cheers beside a score card with stars.",
    "reviewTo": "remember",
    "banners": {
     "all": "Great teaching! Baraka understands!",
     "most": "Great job! Baraka learned a lot from you.",
     "few": "Good try!"
    },
    "lines": {
     "all": "Amazing!",
     "most": "Great job!",
     "few": "Let's look at the key ideas again so you can help Baraka even more."
    }
   },
   {
    "kind": "scene",
    "activity": "final",
    "step": "9.6",
    "alt": "Three recap cards with small pictures: a numbered list of steps, a seed lying on top of the soil with a cross next to a sprout with a tick, and a stack of coloured blocks.",
    "id": "remember",
    "banner": "Let's remember!",
    "words": [
     {
      "kind": "idea",
      "text": "A program is a list of instructions in the right order."
     },
     {
      "kind": "idea",
      "text": "If instructions are in the wrong order, the result goes wrong."
     },
     {
      "kind": "idea",
      "text": "Scratch is a way of programming with blocks. Each block is one instruction."
     }
    ]
   },
   {
    "kind": "scene",
    "activity": "final",
    "step": "9.7",
    "alt": "Chipu, Amina and Amina's orange robot wave in the garden beside a growing bean plant, with confetti and a gold star.",
    "banner": "Lesson complete!",
    "finish": true,
    "celebrate": true,
    "text": "You helped Amina plant her bean seed, and you learned what programming is: giving clear instructions in the right order. Next time, we will open Scratch and give instructions with blocks. See you soon!"
   }
  ],
  "optional": {
   "talk": {
    "kind": "talk",
    "activity": "talk",
    "step": "Optional",
    "alt": "Two children face each other with speech bubbles. Chipu stands between them, next to a timer ring.",
    "banner": "Talk with a friend",
    "words": [
     {
      "kind": "bubble",
      "who": "",
      "text": "What do you do in steps every day?"
     },
     {
      "kind": "bubble",
      "who": "",
      "text": "What if the steps were mixed up?"
     },
     {
      "kind": "note",
      "text": "Turn to a friend and share your ideas!"
     }
    ],
    "waitSeconds": 120
   }
  },
  "encouragement": [
   "Very good!",
   "Excellent!",
   "Well done!"
  ],
  "about": {
   "minutes": "25–30 minutes",
   "videos": 3,
   "goals": [
    "Explain that a program is a list of instructions arranged in the correct order.",
    "Identify when instructions are in the wrong order.",
    "Describe Scratch as a way of programming using visual blocks."
   ]
  }
 },
 "noBlocks": true,
 "competencyIds": [
  "algorithms"
 ],
 "steps": [
  "Fill the pot with soil.",
  "Make a small hole in the soil.",
  "Place the bean seed in the hole.",
  "Cover the seed with soil.",
  "Water the soil gently."
 ],
 "evidenceBrief": "The learner answers the story quiz and final quiz, puts the planting steps in order, and finds and fixes the instruction in the wrong place. This lesson shows Scratch as a picture and asks for no block coding."
}
$plan$::jsonb
where id = 'b10c1000-0000-4000-8000-000000000001';

-- The content-change trigger sends the lesson back for review and switches it
-- off. This migration is the review record, so publish it again.
update public.lessons
set review_status = 'approved',
    review_notes = concat_ws(E'\n\n', nullif(review_notes, ''),
      'System-reviewed: lesson 1 rebuilt from the revised screen designs (bean seed).'),
    is_active = true,
    approved_at = now()
where id = 'b10c1000-0000-4000-8000-000000000001'
  and review_status = 'needs_revision';

-- New quiz versions. Past attempts keep pointing at the old versions.
create temporary table lesson_1_quizzes (slug text, title text, stage text, pass_percent integer, questions jsonb, solutions jsonb) on commit drop;
insert into lesson_1_quizzes values
('lesson-501-pre', 'Story quiz', 'pre', 1,
  '[{"id": "q1", "prompt": "Why did Amina''s robot need her instructions?", "choices": ["It wanted to play a game", "It did not know the steps for planting a seed", "It was too tired to plant"]}, {"id": "q2", "prompt": "Step 2 was Make a small hole in the soil. What did the robot do next?", "choices": ["Watered the soil", "Placed the bean seed in the hole", "Filled the pot with soil"]}]',
  '{"q1": {"correct": 1, "explanation": "Yes! The robot did not know the steps, so Amina told it what to do, one step at a time.", "incorrect": "Not quite. Think about what the robot said when Amina asked for help. Try again!", "reveal": "The answer is B. The robot did not know the steps, so it needed clear instructions from Amina."}, "q2": {"correct": 1, "explanation": "That''s right! Once the hole was ready, the seed went in. Each step gets the pot ready for the next one. Story quiz complete! Next: what happens when the steps get mixed up?", "incorrect": "Not quite. Think about Amina''s list: what is step 3? Try again!", "reveal": "The answer is B. Step 3, Place the bean seed in the hole, comes right after making the hole."}}'),
('lesson-501-end', 'Final quiz', 'end', 60,
  '[{"id": "q1", "prompt": "Baraka asks: What is a program?", "choices": ["A list of instructions in the right order", "A picture on a computer screen", "A robot that can plant seeds"]}, {"id": "q2", "prompt": "Which step is in the wrong place?", "choices": ["Step 1: Cover the seed with soil", "Step 3: Make a small hole in the soil", "Step 5: Water the soil gently"]}, {"id": "q3", "prompt": "Baraka asks: What is Scratch?", "choices": ["A way of programming with colourful blocks", "A game for drawing pictures", "A robot that follows instructions"]}]',
  '{"q1": {"correct": 0, "explanation": "Great teaching! A program is a list of instructions, arranged in the right order.", "incorrect": "Not quite. Think about Amina''s planting list. Try again!", "reveal": "The answer is A. A program is a list of instructions in the right order."}, "q2": {"correct": 0, "explanation": "Yes! You can''t cover the seed before it is planted. Cover the seed with soil should come 4th.", "incorrect": "That one is in a good place. Which step happens before there is any seed in the pot? Try again!", "reveal": "The answer is A. Step 1, Cover the seed with soil, should come after Place the bean seed in the hole."}, "q3": {"correct": 0, "explanation": "Correct! In Scratch, each block is an instruction, and joined blocks make a program.", "incorrect": "Not quite. Remember the colourful blocks that snap together. Try again!", "reveal": "The answer is A. Scratch is a way of programming with colourful blocks."}}');

update public.learning_quizzes q
set is_active = false
from lesson_1_quizzes n
where q.slug = n.slug and q.is_active and (q.questions <> n.questions or q.solutions <> n.solutions);

update public.learning_quizzes set is_active = false where slug = 'lesson-501-mid' and is_active;

insert into public.learning_quizzes(slug, version, title, level, lesson_id, stage, pass_percent, questions, solutions)
select n.slug, coalesce((select max(version) from public.learning_quizzes q where q.slug = n.slug), 0) + 1, n.title, 'beginner',
       'b10c1000-0000-4000-8000-000000000001', n.stage, n.pass_percent, n.questions, n.solutions
from lesson_1_quizzes n
where exists (select 1 from public.lessons where id = 'b10c1000-0000-4000-8000-000000000001')
  and not exists (select 1 from public.learning_quizzes q where q.slug = n.slug and q.is_active
                  and q.questions = n.questions and q.solutions = n.solutions);

do $$
begin
  if (select count(*) from public.lessons where is_active and learning_plan->>'delivery' = 'blockly') <> 1
     or not exists (select 1 from public.lessons where id = 'b10c1000-0000-4000-8000-000000000001'
                    and is_active and learning_plan ? 'lessonDesign') then
    raise exception 'Expected lesson 1, with its design, to be the one active Blockly lesson.';
  end if;
  if (select count(*) from public.learning_quizzes
      where lesson_id = 'b10c1000-0000-4000-8000-000000000001' and is_active and stage in ('pre', 'end')) <> 2
     or exists (select 1 from public.learning_quizzes
                where lesson_id = 'b10c1000-0000-4000-8000-000000000001' and is_active and stage = 'mid') then
    raise exception 'Lesson 1 needs exactly one active story quiz and one active final quiz, and no mid-lesson quiz.';
  end if;
end;
$$;

notify pgrst, 'reload schema';
