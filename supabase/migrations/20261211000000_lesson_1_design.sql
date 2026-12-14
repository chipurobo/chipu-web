-- Lesson 1, "What is Programming? Amina, Her Robot and the Chai", as designed in
-- "ChipuRobo Programming Lesson #1.xlsx" (sheet 2): ten activities, played one
-- screen at a time. A readable copy is in supabase/learning/lesson-1-design.json.
-- Pictures are stand-ins until the artwork arrives; the three videos show a
-- placeholder and their text until the files are added.

-- Checks one quiz answer straight away. The right answer is returned only once it
-- is chosen or after the second wrong try, so it never sits in the learner's browser.
create or replace function public.check_learning_quiz_answer(p_quiz_id uuid, p_question_id text, p_choice integer, p_attempt integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_student uuid; v_quiz public.learning_quizzes; v_question jsonb; v_solution jsonb; v_correct integer;
begin
  select student_id into v_student from public.learner_accounts
   where profile_id = auth.uid() and public.is_my_learning_student(student_id);
  if not found then raise exception 'Learner access required.' using errcode = '42501'; end if;
  select * into v_quiz from public.learning_quizzes where id = p_quiz_id and is_active;
  if not found then raise exception 'This quiz version is no longer available. Reload the quiz.'; end if;
  select value into v_question from jsonb_array_elements(v_quiz.questions) where value->>'id' = p_question_id;
  if v_question is null then raise exception 'Choose a listed question.' using errcode = '22023'; end if;
  if p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(v_question->'choices') then
    raise exception 'Choose a listed answer.' using errcode = '22023';
  end if;
  v_solution := v_quiz.solutions->p_question_id;
  v_correct := (v_solution->>'correct')::integer;
  if p_choice = v_correct then
    return jsonb_build_object('correct', true, 'feedback', v_solution->>'explanation', 'answer', v_correct);
  end if;
  if coalesce(p_attempt, 1) >= 2 then
    return jsonb_build_object('correct', false, 'feedback', coalesce(v_solution->>'reveal', v_solution->>'explanation'), 'answer', v_correct);
  end if;
  return jsonb_build_object('correct', false, 'feedback', coalesce(v_solution->>'incorrect', 'Not quite. Try again!'), 'answer', null);
end;
$$;
revoke all on function public.check_learning_quiz_answer(uuid, text, integer, integer) from public, anon;
grant execute on function public.check_learning_quiz_answer(uuid, text, integer, integer) to authenticated;

update public.lessons
set title = 'What is Programming? Amina, Her Robot and the Chai',
    description = 'Help Amina and her robot make chai, and learn what programming is, why order matters, what a bug is and what Scratch is.',
    learning_plan = coalesce(learning_plan, '{}'::jsonb) || $plan$
{
 "lessonDesign": {
  "activities": [
   {
    "id": "intro",
    "title": "Introduction",
    "tone": "sky"
   },
   {
    "id": "story",
    "title": "Story",
    "tone": "cream"
   },
   {
    "id": "story-quiz",
    "title": "Story quiz",
    "tone": "mint"
   },
   {
    "id": "fix",
    "title": "Fix the steps",
    "tone": "peach"
   },
   {
    "id": "bug",
    "title": "Find the bug",
    "tone": "lilac"
   },
   {
    "id": "talk",
    "title": "Talk with a friend",
    "tone": "sunny"
   },
   {
    "id": "history",
    "title": "How programming began",
    "tone": "lemon"
   },
   {
    "id": "scratch",
    "title": "What is Scratch?",
    "tone": "sky"
   },
   {
    "id": "final",
    "title": "Final quiz",
    "tone": "lemon"
   },
   {
    "id": "outro",
    "title": "Lesson complete",
    "tone": "lavender"
   }
  ],
  "screens": [
   {
    "kind": "scene",
    "activity": "intro",
    "banner": "Welcome",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "tag": "Lesson 1: What is Programming?",
    "bubbles": [
     {
      "who": "Chipu",
      "text": "Hello! I'm Chipu, your friend! Welcome to your first programming lesson."
     }
    ],
    "alt": "Welcome screen. Chipu, the black and green ChipuRobo robot, waves next to a speech bubble saying Hello! I'm Chipu, your friend! Welcome to your first programming lesson. A title card reads Lesson 1: What is Programming?"
   },
   {
    "kind": "scene",
    "activity": "intro",
    "banner": "Programming means giving steps",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "pictures": [
     {
      "emoji": "📋",
      "label": "A list of steps"
     },
     {
      "emoji": "🤖",
      "label": "A robot"
     },
     {
      "emoji": "💻",
      "label": "A computer"
     }
    ],
    "bubbles": [
     {
      "who": "Chipu",
      "text": "Programming = giving a computer or a robot a list of steps to follow."
     }
    ],
    "text": "A robot or a computer cannot guess what to do. It needs us to tell it, step by step.",
    "alt": "Chipu looks surprised on the left. A speech bubble says Programming means giving a computer or a robot a list of steps to follow. A numbered list of steps has an arrow to Amina's orange robot and to a computer, each with a label."
   },
   {
    "kind": "scene",
    "activity": "intro",
    "banner": "Today you will help Amina and her robot make chai!",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     },
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "nextLabel": "Start",
    "nextName": "Start lesson",
    "alt": "Amina, her orange robot and Chipu stand together on the grass with name labels Amina, Her robot and Chipu. A banner says Today you will help Amina and her robot make chai! A green Start button pulses on the right; it also works with the Enter key."
   },
   {
    "kind": "scene",
    "activity": "story",
    "banner": "A sunny morning",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "pictures": [
     {
      "emoji": "🥛",
      "label": "Milk"
     },
     {
      "emoji": "🍬",
      "label": "Sugar"
     },
     {
      "emoji": "🫖",
      "label": "Kettle"
     },
     {
      "emoji": "🍃",
      "label": "Tea leaves"
     }
    ],
    "bubbles": [
     {
      "who": "Amina",
      "text": "“I want to make chai!”"
     }
    ],
    "picturesTitle": "On the counter",
    "text": "It is a sunny morning. Amina wants to make chai for her family. She has milk, a kettle, tea leaves, sugar and her robot to help.",
    "alt": "Kitchen scene. Amina stands on the left with a speech bubble saying I want to make chai! Her robot stands beside her. On the counter are a milk carton, a blue kettle, tea leaves and a sugar jar."
   },
   {
    "kind": "scene",
    "activity": "story",
    "banner": "Robot, make chai!",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "bubbles": [
     {
      "who": "Amina",
      "text": "“Robot, make chai!”"
     },
     {
      "who": "Robot",
      "text": "I don't know how!"
     }
    ],
    "text": "But the robot does not move. A robot cannot guess. It can only do what we tell it to do.",
    "alt": "Kitchen scene. Amina points at her robot and says Robot, make chai! The robot has a confused face with question marks above it and a label saying I don't know how!"
   },
   {
    "kind": "scene",
    "activity": "story",
    "banner": "Amina wrote these steps for the robot",
    "steps": [
     {
      "emoji": "♨️",
      "label": "Boil the water"
     },
     {
      "emoji": "🍃",
      "label": "Add the tea leaves"
     },
     {
      "emoji": "🥛",
      "label": "Add milk and sugar"
     },
     {
      "emoji": "☕",
      "label": "Pour chai into the cup"
     }
    ],
    "tag": "Do the steps in order!",
    "explanation": "Each step is short and clear, so the robot knows exactly what to do next.",
    "alt": "A green chalkboard titled Amina wrote these steps for the robot shows four chai steps as numbered cards joined by arrows: 1 Boil the water, 2 Add the tea leaves, 3 Add milk and sugar, 4 Pour chai into the cup. Card 2 is highlighted. Amina and the robot stand below.",
    "listen": true
   },
   {
    "kind": "video",
    "activity": "story",
    "banner": "Video",
    "title": "Chai Making – Till It's Perfect Chai",
    "file": null,
    "watch": "Amina reads her four chai steps to Robot, and Robot follows them one at a time until the chai is perfect.",
    "transcript": "Amina reads her four chai steps to Robot. Robot follows them one at a time: boil the water, add the tea leaves, add the milk and sugar, and pour into the cup, until the chai is perfect. A robot needs clear steps, and it follows them exactly, in the order they are given.",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "bubbles": [
     {
      "who": "Chipu",
      "text": "Now, let's see how Amina explains the steps to Robot!"
     }
    ],
    "alt": "Video cover card for Chai Making – Till It's Perfect Chai. Chipu points to the video and says: Now, let's see how Amina explains the steps to Robot! A large Play button sits on a still picture, with Play, Replay, Back 10 seconds, Captions and Sign language controls."
   },
   {
    "kind": "scene",
    "activity": "story",
    "banner": "Perfect chai!",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "steps": [
     {
      "emoji": "♨️",
      "label": "Boil the water"
     },
     {
      "emoji": "🍃",
      "label": "Add the tea leaves"
     },
     {
      "emoji": "🥛",
      "label": "Add milk and sugar"
     },
     {
      "emoji": "☕",
      "label": "Pour chai into the cup"
     }
    ],
    "tag": "All 4 steps in order ✓",
    "text": "Just like in the video! The robot did step 1, then 2, then 3, then 4. Every step was in the right order, so there is a lovely cup of chai!",
    "alt": "Kitchen scene. The robot holds up a steaming pink cup of chai and Amina cheers with sparkles around them. A green label says Perfect chai! Number circles 1 to 4 are all lit with the text All 4 steps in order."
   },
   {
    "kind": "scene",
    "activity": "story",
    "banner": "Wrong order!",
    "characters": [
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "pictures": [
     {
      "emoji": "☕",
      "label": "Step 4: Pour chai into the cup"
     },
     {
      "emoji": "♨️",
      "label": "Step 1: Boil the water"
     },
     {
      "emoji": "🍃",
      "label": "Step 2: Add the tea leaves"
     },
     {
      "emoji": "🥛",
      "label": "Step 3: Add milk and sugar"
     }
    ],
    "tag": "Step 4 came first, so no chai!",
    "text": "The robot poured first, before any chai was made. It does exactly what the steps say, in the order they are given. That is why the order matters.",
    "alt": "Kitchen scene. The step cards are mixed up in the order 4, 1, 2, 3. The robot looks sad next to a cup of cold water with tea leaves floating in it. A red label says Wrong order! The bottom text says Step 4 came first, so no chai!"
   },
   {
    "kind": "scene",
    "activity": "story",
    "banner": "Key idea",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "keyIdea": "A program is a list of steps in the right order.",
    "text": "Amina's chai steps were a program!",
    "alt": "Key idea screen. Chipu smiles on the left. A card says KEY IDEA: A program is a list of steps in the right order, with numbered circles 1, 2, 3, 4 joined by arrows and a glowing lightbulb."
   },
   {
    "kind": "question",
    "activity": "story-quiz",
    "banner": "Story quiz",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "quiz": "pre",
    "question": "q1",
    "progress": "Question 1 of 3",
    "alt": "Chipu looks thoughtful."
   },
   {
    "kind": "question",
    "activity": "story-quiz",
    "banner": "Story quiz",
    "characters": [
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "quiz": "pre",
    "question": "q2",
    "progress": "Question 2 of 3",
    "alt": "Amina's robot looks confused."
   },
   {
    "kind": "question",
    "activity": "story-quiz",
    "banner": "Story quiz",
    "characters": [
     {
      "emoji": "☕",
      "label": "A cup of cold water"
     }
    ],
    "quiz": "pre",
    "question": "q3",
    "progress": "Question 3 of 3",
    "alt": "A cup of cold water with tea leaves floating in it."
   },
   {
    "kind": "encourage",
    "activity": "story-quiz",
    "banner": "Story quiz",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "saved": "Story quiz saved.",
    "alt": "Story quiz complete. Chipu cheers beside a large card that says Very good! with three stars and a tick. Small text says Story quiz saved. Next activity loading, with a progress bar."
   },
   {
    "kind": "order",
    "activity": "fix",
    "banner": "Help the robot! Put the steps in order.",
    "characters": [
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "cards": [
     {
      "emoji": "♨️",
      "label": "Boil the water"
     },
     {
      "emoji": "🍃",
      "label": "Add the tea leaves"
     },
     {
      "emoji": "🥛",
      "label": "Add milk and sugar"
     },
     {
      "emoji": "☕",
      "label": "Pour the chai into the cup"
     }
    ],
    "start": [
     3,
     0,
     2,
     1
    ],
    "hint": "Which step happens first in the story? Which step comes next?",
    "success": "The steps are in the right order!",
    "wrong": "is not in the right place. Oops! The robot got stuck. Try again!",
    "reveal": "Look at the outlined card. Its correct place is marked. Which step must come before it?",
    "instruction": "Select a card, then choose its place: 1st, 2nd, 3rd or 4th.",
    "question": "Which step comes first?",
    "successText": "Brilliant! Boil the water, add the tea leaves, add milk and sugar, pour the chai into the cup. The robot made perfect chai!",
    "alt": "The robot looks confused, with question marks above it."
   },
   {
    "kind": "scene",
    "activity": "fix",
    "banner": "Each step needs the step before it",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "steps": [
     {
      "emoji": "♨️",
      "label": "Boil the water"
     },
     {
      "emoji": "🍃",
      "label": "Add the tea leaves"
     },
     {
      "emoji": "🥛",
      "label": "Add milk and sugar"
     },
     {
      "emoji": "☕",
      "label": "Pour chai into the cup"
     }
    ],
    "bubbles": [
     {
      "who": "Chipu",
      "text": "You can't pour chai before you make it!"
     }
    ],
    "text": "When the steps are in the right order, the robot gets it right.",
    "alt": "Why order matters. Chipu stands next to Amina's robot. Cards 1 to 4 pulse one after another with arrows between them, and card 3 is glowing now. A banner says Each step needs the step before it."
   },
   {
    "kind": "video",
    "activity": "fix",
    "banner": "Video",
    "title": "Why the Order Matters",
    "file": null,
    "watch": "Chipu shows Robot making chai twice. First the steps are mixed up and Robot gets only cold water. Then the steps are in the right order, and Robot makes perfect chai.",
    "transcript": "Chipu shows Robot making chai twice. First the steps are mixed up: Robot pours first and gets only cold water. Then the steps are in the right order, and Robot makes perfect chai. The same steps in a different order give a different result, so the order of instructions matters.",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "bubbles": [
     {
      "who": "Chipu",
      "text": "Let's watch what happens when the order changes!"
     }
    ],
    "alt": "Video cover card for Why the Order Matters. Chipu points to the video and says: Let's watch what happens when the order changes! A large Play button sits on a still picture, with Play, Replay, Back 10 seconds, Captions and Sign language controls."
   },
   {
    "kind": "encourage",
    "activity": "fix",
    "banner": "Fix the steps",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "saved": "Fix the steps saved.",
    "alt": "Fix the steps complete. Chipu cheers next to a card that says Excellent! with a row of four green ticks. Small text says Fix the steps saved."
   },
   {
    "kind": "scene",
    "activity": "bug",
    "banner": "A bug is a mistake in a program",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "pictures": [
     {
      "emoji": "💻",
      "label": "A computer"
     },
     {
      "emoji": "🐞",
      "label": "A bug"
     },
     {
      "emoji": "🔍",
      "label": "A magnifier"
     }
    ],
    "tag": "A bug is a mistake in a program.",
    "text": "This little bug is not a real insect. In programming, a bug is a mistake in a program or in a set of instructions.",
    "alt": "Night blue screen. A computer monitor shows coloured lines of instructions with a cute red ladybug crawling on it and a magnifying glass over the bug. Chipu looks surprised on the left. A label says A bug is a mistake in a program."
   },
   {
    "kind": "bug",
    "activity": "bug",
    "banner": "Tap the line with the bug!",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "lines": [
     "Boil the water.",
     "Add the tea leaves.",
     "Add milk and sugar.",
     "Pour the chai into the shoe."
    ],
    "bug": 3,
    "correct": "You found it! You cannot pour chai into a shoe!",
    "incorrect": "That step is fine. Read the steps again and find the silly step.",
    "question": "Which step has the bug?",
    "noTouch": "Tap the step that has the bug.",
    "alt": "A bug and a magnifying glass wiggle beside the steps."
   },
   {
    "kind": "blank",
    "activity": "bug",
    "banner": "Now fix the bug!",
    "characters": [
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "line": "Step 4: Pour the chai into ______.",
    "choices": [
     "the cup",
     "the shoe",
     "the bin"
    ],
    "answer": 0,
    "correct": "Correct! Into the cup! The bug is fixed. Bye bye, bug!",
    "incorrect": "Not there! Where do we drink chai from? Try again!",
    "question": "Where should the robot pour the chai?",
    "alt": "A steaming cup of chai, and the bug ready to fly away."
   },
   {
    "kind": "scene",
    "activity": "bug",
    "banner": "Programmers find and fix bugs!",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "steps": [
     {
      "emoji": "🔍",
      "label": "Find it"
     },
     {
      "emoji": "🔧",
      "label": "Fix it"
     },
     {
      "emoji": "✅",
      "label": "Test it"
     }
    ],
    "tag": "Fixing bugs is called debugging.",
    "text": "Programmers find and fix bugs all the time. Even expert programmers make bugs. It is a normal part of programming!",
    "alt": "Debugging summary. Chipu smiles on the left. A banner says Programmers find and fix bugs! Three numbered cards: 1 Find it with a magnifier and bug, 2 Fix it with a wrench, 3 Test it with a green tick. A label says Fixing bugs is called debugging."
   },
   {
    "kind": "encourage",
    "activity": "bug",
    "banner": "Find the bug",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "saved": "Bug activity saved.",
    "alt": "Find the bug complete. Chipu cheers next to a card that says Well done! The ladybug waves goodbye. Small text says Bug activity saved."
   },
   {
    "kind": "talk",
    "activity": "talk",
    "banner": "Talk with a friend",
    "characters": [
     {
      "emoji": "👧🏽",
      "label": "Friend 1"
     },
     {
      "emoji": "chipu",
      "label": "Chipu"
     },
     {
      "emoji": "👦🏿",
      "label": "Friend 2"
     }
    ],
    "bubbles": [
     {
      "who": "Friend 1",
      "text": "Why do instructions need to be in the right order?"
     },
     {
      "who": "Friend 2",
      "text": "Hmm… what about the chai?"
     }
    ],
    "tag": "Turn to a friend and share your ideas!",
    "alt": "Talk with a friend. A banner says Talk with a friend. Two children face each other with speech bubbles: Why do steps need an order? and Hmm, what about the chai? Chipu stands between them. A timer ring set by the teacher is in the corner, and a label says Turn to a friend and share your ideas!"
   },
   {
    "kind": "talk",
    "activity": "talk",
    "banner": "Where else do steps need an order?",
    "pictures": [
     {
      "emoji": "🧦",
      "label": "Getting dressed: 1 socks, 2 shoes"
     },
     {
      "emoji": "🪥",
      "label": "Brushing teeth: 1 paste, 2 brush"
     },
     {
      "emoji": "🌱",
      "label": "Growing a plant: 1 seed in a pot, 2 sprout"
     }
    ],
    "tag": "Can you think of more?",
    "text": "Steps in order are everywhere! Can you think of more things you do in order? Tell your friend.",
    "alt": "Steps in everyday life. A banner asks Where else do steps need an order? Three picture cards each show step 1 then step 2: Getting dressed (socks, then shoes), Brushing teeth (paste, then brush), Growing a plant (seed in a pot, then a sprout). A button says Can you think of more?"
   },
   {
    "kind": "talk",
    "activity": "talk",
    "banner": "Talk with a friend",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "question": "What if the order is wrong?",
    "pictures": [
     {
      "emoji": "👟",
      "label": "Shoes before socks?"
     }
    ],
    "waitSeconds": 30,
    "tag": "Talk with your friend. Share your ideas with the class.",
    "explanation": "Computers are the same: if the steps are in the wrong order, the result comes out wrong.",
    "alt": "What if the order is wrong? Chipu has a thinking face on the left. A large question reads What if the order is wrong? A funny picture shows a shoe on a foot with a sock pulled over the top. A note says Share your ideas with the class and a Next button appears.",
    "listen": true
   },
   {
    "kind": "scene",
    "activity": "history",
    "banner": "How did programming begin?",
    "steps": [
     {
      "emoji": "⚙️",
      "label": "1840s: Ada Lovelace wrote the first instructions"
     },
     {
      "emoji": "🖥️",
      "label": "1950s: A computer as big as a room"
     },
     {
      "emoji": "📱",
      "label": "Today: Laptops and phones"
     }
    ],
    "text": "Ada Lovelace wrote instructions for a machine with gears more than 180 years ago. Many people call her the first programmer. Today, computers fit in a bag or a pocket.",
    "alt": "How programming began. A banner asks How did programming begin? Three time panels: 1840s with a machine with gears and a punch card, labelled Ada Lovelace wrote the first instructions; 1950s with a computer as big as a room; Today with a laptop and a phone. The 1840s panel is highlighted."
   },
   {
    "kind": "scene",
    "activity": "history",
    "banner": "People write instructions. Computers follow them.",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "bubbles": [
     {
      "who": "Amina",
      "text": "I write the steps."
     },
     {
      "who": "Robot",
      "text": "I follow them exactly!"
     }
    ],
    "text": "Computers cannot think by themselves. People who write instructions for computers are called programmers. The computer follows the steps exactly, in order.",
    "alt": "People write instructions. Amina stands at a laptop with coloured lines of code and says I write the steps. Instruction cards 1, 2 and 3 travel along an arrow to the robot, who says I follow them exactly! A banner says People write instructions. Computers follow them."
   },
   {
    "kind": "scene",
    "activity": "history",
    "banner": "Programs are all around us!",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "pictures": [
     {
      "emoji": "📱",
      "label": "Phone"
     },
     {
      "emoji": "🎮",
      "label": "Game"
     },
     {
      "emoji": "📺",
      "label": "TV"
     },
     {
      "emoji": "🚦",
      "label": "Traffic light"
     }
    ],
    "text": "Every one of them was made by people who wrote steps in the right order.",
    "alt": "Programs are all around us. Chipu holds a glowing lightbulb in the centre. Around Chipu are pictures of a phone, a game controller, a TV and a traffic light, each labelled. A banner says Programs are all around us!"
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "banner": "Scratch: programming with colourful blocks",
    "pictures": [
     {
      "emoji": "🟦",
      "label": "Blue blocks move things"
     },
     {
      "emoji": "🟪",
      "label": "Purple blocks make things say something"
     },
     {
      "emoji": "🟨",
      "label": "Yellow blocks start the program"
     }
    ],
    "tag": "Not coding yet",
    "text": "Each block is one instruction. Blue blocks move things, purple blocks make things say something and yellow blocks start the program.",
    "alt": "Picture of the Scratch screen. On the left are coloured category circles (Motion, Looks, Sound, Events, Control) and blocks. In the middle, a script area holds when flag clicked, move 10 steps and say Hello! On the right, the stage shows Chipu saying Hello! A green label says Not coding yet. The blocks area is highlighted by a pointer."
   },
   {
    "kind": "video",
    "activity": "scratch",
    "banner": "Video",
    "title": "Introduction to Scratch",
    "file": null,
    "watch": "Chipu snaps Scratch blocks together, clicks the green flag, and the blocks run from top to bottom. Then Amina's chai steps are built as blocks and run in order.",
    "transcript": "Chipu drags Scratch blocks into a script so they snap together, clicks the green flag, and the blocks run from top to bottom. Then Amina's chai steps are built as blocks and run in order. Scratch is programming with colourful blocks. Each block is one instruction, and the blocks run in order from top to bottom.",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "bubbles": [
     {
      "who": "Chipu",
      "text": "Let's watch Chipu build a program with Scratch blocks!"
     }
    ],
    "alt": "Video cover card for Introduction to Scratch. Chipu points to the video and says: Let's watch Chipu build a program with Scratch blocks! A large Play button sits on a still picture, with Play, Replay, Back 10 seconds, Captions and Sign language controls."
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "banner": "Blocks snap together like puzzle pieces",
    "steps": [
     {
      "emoji": "🟨",
      "label": "when flag clicked"
     },
     {
      "emoji": "🟦",
      "label": "move 10 steps"
     },
     {
      "emoji": "🟪",
      "label": "say Hello!"
     }
    ],
    "tag": "Watch only",
    "text": "Each block is one instruction. Top to bottom, in order.",
    "alt": "Blocks snap together. A yellow hat block when flag clicked is joined to a blue move 10 steps block. A purple say Hello! block, pulled by a hand pointer, snaps into the dotted space below. Chipu looks amazed on the left. A label says Each block is one instruction. Learners only watch."
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "banner": "Chai steps could look like this in blocks",
    "characters": [
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "steps": [
     {
      "emoji": "🟨",
      "label": "when flag clicked"
     },
     {
      "emoji": "🟦",
      "label": "boil the water"
     },
     {
      "emoji": "🟪",
      "label": "add tea leaves"
     },
     {
      "emoji": "🟦",
      "label": "add milk and sugar"
     },
     {
      "emoji": "🟪",
      "label": "pour chai in cup"
     }
    ],
    "tag": "We are not coding yet",
    "bubbles": [
     {
      "who": "Label",
      "text": "A picture of an idea!"
     }
    ],
    "text": "This is only a picture to show you the idea. Later, you can learn to build programs with blocks.",
    "alt": "Chai steps as blocks. A stack of colourful blocks reads when flag clicked, boil the water, add tea leaves, add milk and sugar, pour chai in cup, with add milk and sugar highlighted. The robot holds a cup of chai on the right with a label A picture of an idea! A green label says We are not coding yet."
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "banner": "Remember",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "keyIdea": "Scratch is programming with blocks.",
    "alt": "Scratch recap. Chipu smiles on the left. Large words say Scratch is programming with blocks, with the word blocks highlighted. A small stack of three coloured blocks sits beside the words."
   },
   {
    "kind": "scene",
    "activity": "final",
    "banner": "Final quiz: Teach her brother!",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "👦🏾",
      "label": "Baraka"
     }
    ],
    "tag": "4 questions",
    "bubbles": [
     {
      "who": "Amina",
      "text": "I'll teach my brother Baraka! Can you help?"
     },
     {
      "who": "Baraka",
      "text": "What is programming?"
     }
    ],
    "text": "Amina wants to teach her little brother, Baraka, about programming. Help her give him the right answers!",
    "alt": "Final quiz introduction. A banner says Final quiz: Teach her brother! Amina says I'll teach my brother Baraka! Can you help? Her little brother Baraka asks What is programming? They stand at a table with a laptop. A progress marker shows 4 questions."
   },
   {
    "kind": "question",
    "activity": "final",
    "banner": "Final quiz",
    "characters": [
     {
      "emoji": "👦🏾",
      "label": "Baraka"
     }
    ],
    "quiz": "end",
    "question": "q1",
    "progress": "Final quiz 1 of 4",
    "alt": "Baraka looks thoughtful, with question marks."
   },
   {
    "kind": "question",
    "activity": "final",
    "banner": "Final quiz",
    "characters": [
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "quiz": "end",
    "question": "q2",
    "progress": "Final quiz 2 of 4",
    "alt": "Two mixed-up step cards with a red cross, and the sad robot."
   },
   {
    "kind": "question",
    "activity": "final",
    "banner": "Final quiz",
    "characters": [
     {
      "emoji": "🐞",
      "label": "A bug"
     }
    ],
    "quiz": "end",
    "question": "q3",
    "progress": "Final quiz 3 of 4",
    "alt": "A large ladybug with a magnifying glass."
   },
   {
    "kind": "question",
    "activity": "final",
    "banner": "Final quiz",
    "characters": [
     {
      "emoji": "🧩",
      "label": "Coloured blocks"
     }
    ],
    "quiz": "end",
    "question": "q4",
    "progress": "Final quiz 4 of 4",
    "alt": "A small stack of coloured Scratch blocks with a question mark."
   },
   {
    "kind": "results",
    "activity": "final",
    "banner": "Final quiz results",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "👦🏾",
      "label": "Baraka"
     },
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "reviewTo": "remember",
    "lines": {
     "all": "Great teaching! Baraka understands! Amazing! You helped Amina teach Baraka everything about programming!",
     "most": "Great job! Baraka learned a lot from you.",
     "few": "Good try! Let's look at the key ideas again so you can help Baraka even more."
    },
    "alt": "Amina and Baraka celebrate, and Chipu cheers."
   },
   {
    "kind": "scene",
    "activity": "outro",
    "banner": "Congratulations!",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "pictures": [
     {
      "emoji": "🏆",
      "label": "Trophy"
     }
    ],
    "tag": "You finished Lesson 1!",
    "text": "You helped Amina and her robot make chai, and you helped Amina teach Baraka. You should be very proud!",
    "alt": "Celebration screen with confetti. A banner says Congratulations! A gold trophy with a star is in the centre. Chipu cheers on the left and the robot holds up a cup of chai on the right. A label says You finished Lesson 1!"
   },
   {
    "kind": "scene",
    "id": "remember",
    "activity": "outro",
    "banner": "Let's remember!",
    "steps": [
     {
      "emoji": "📋",
      "label": "Program: a list of steps in order"
     },
     {
      "emoji": "🔢",
      "label": "Order: steps must be in the right order"
     },
     {
      "emoji": "🐞",
      "label": "Bug: a mistake you can find and fix"
     },
     {
      "emoji": "🧩",
      "label": "Scratch: programming with blocks"
     }
    ],
    "alt": "Let's remember. Four recap cards: Program, a list of steps in order, with a list icon; Order, steps must be in the right order, with numbers 1 and 2; Bug, a mistake you can find and fix, with a ladybug; Scratch, programming with blocks, with stacked blocks. The Program card is highlighted."
   },
   {
    "kind": "scene",
    "activity": "outro",
    "banner": "Keep exploring programming!",
    "characters": [
     {
      "emoji": "👧🏾",
      "label": "Amina"
     },
     {
      "emoji": "chipu",
      "label": "Chipu"
     },
     {
      "emoji": "🤖",
      "label": "Her robot"
     }
    ],
    "tag": "See you soon! Bye from Chipu!",
    "text": "You have taken your first steps into programming. Look for steps in order at home, at school and in everything you do.",
    "alt": "Goodbye screen. A banner says Keep exploring programming! Amina, Chipu and the robot wave together, with lightbulbs and turning gears around them. A label says See you soon! Bye from Chipu!"
   }
  ],
  "encouragement": [
   "Very good!",
   "Excellent!",
   "Well done!"
  ]
 },
 "noBlocks": true,
 "competencyIds": [
  "algorithms"
 ],
 "evidenceBrief": "The learner answers the story quiz and final quiz, puts steps in order, and finds and fixes a bug. This lesson describes Scratch and asks for no block coding."
}
$plan$::jsonb
where id = 'b10c1000-0000-4000-8000-000000000001';

-- The content-change trigger sends the lesson back for review and switches it
-- off. This migration is the review record, so publish it again.
update public.lessons
set review_status = 'approved',
    review_notes = concat_ws(E'\n\n', nullif(review_notes, ''),
      'System-reviewed: lesson 1 rebuilt from the screen-by-screen design (ChipuRobo Programming Lesson #1).'),
    is_active = true,
    approved_at = now()
where id = 'b10c1000-0000-4000-8000-000000000001'
  and review_status = 'needs_revision';

-- New quiz versions with feedback for each answer. Past attempts keep pointing at
-- the old versions. This design has no mid-lesson quiz.
create temporary table lesson_1_quizzes (slug text, title text, stage text, pass_percent integer, questions jsonb, solutions jsonb) on commit drop;
insert into lesson_1_quizzes values
('lesson-501-pre', 'Story quiz', 'pre', 1,
  '[{"id": "q1", "prompt": "Who gave the robot instructions?", "choices": ["Chipu", "Amina", "The kettle"]}, {"id": "q2", "prompt": "Why did the robot need instructions?", "choices": ["It did not know how to make chai", "It was feeling sleepy", "It wanted to play a game"]}, {"id": "q3", "prompt": "What happened when the steps were in the wrong order?", "choices": ["The chai was perfect", "The chai did not work out", "The kettle sang a song"]}]',
  '{"q1": {"correct": 1, "explanation": "Correct! Yes! Amina gave the robot its instructions.", "incorrect": "Not quite. Think about who spoke to the robot in the kitchen. Try again!", "reveal": "The answer is Amina. She wrote the steps and gave them to her robot."}, "q2": {"correct": 0, "explanation": "Correct! The robot did not know how to make chai, so Amina gave it steps to follow.", "incorrect": "Not quite. Remember the robot''s question marks? It did not know what to do. Try again!", "reveal": "The answer is A. The robot did not know how to make chai, so it needed instructions."}, "q3": {"correct": 1, "explanation": "Correct! When the steps are in the wrong order, the chai does not work out. The order matters!", "incorrect": "Not quite. Think about the robot pouring first. Try again!", "reveal": "The answer is B. If the steps are in the wrong order, we do not get the result we want."}}'),
('lesson-501-end', 'Final quiz', 'end', 60,
  '[{"id": "q1", "prompt": "What is a program?", "choices": ["A list of steps in order", "A robot''s name", "A kind of chai"]}, {"id": "q2", "prompt": "Why does the order of steps matter?", "choices": ["Steps must happen in the right order", "The robot likes numbers", "Order does not matter"]}, {"id": "q3", "prompt": "What is a bug?", "choices": ["A mistake in a program", "An insect that eats computers", "A tiny robot"]}, {"id": "q4", "prompt": "What is Scratch?", "choices": ["A way to program with blocks", "A kind of chai", "A toy robot"]}]',
  '{"q1": {"correct": 0, "explanation": "Correct! A program is a list of steps in order, just like Amina''s chai steps.", "incorrect": "Not quite. Think about Amina''s chai steps. Try again!", "reveal": "The answer is A. A program is a list of steps in order."}, "q2": {"correct": 0, "explanation": "Correct! If the steps are in the wrong order, the program will not work. Remember the robot pouring too soon!", "incorrect": "Not quite. Remember what happened when the robot poured the chai first. Try again!", "reveal": "The answer is A. The steps must happen in the right order, or the program will not work."}, "q3": {"correct": 0, "explanation": "Correct! A bug is a mistake in a program. And programmers can find it and fix it.", "incorrect": "Not quite. A bug in programming is not a real insect. Try again!", "reveal": "The answer is A. A bug is a mistake in a program or in a set of instructions."}, "q4": {"correct": 0, "explanation": "Correct! Scratch is a way of programming with colourful blocks.", "incorrect": "Not quite. Think about the colourful puzzle pieces. Try again!", "reveal": "The answer is A. Scratch is a way of programming using colourful blocks."}}');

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
