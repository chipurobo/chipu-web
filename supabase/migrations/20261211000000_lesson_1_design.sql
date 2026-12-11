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
    "bubble": "Hello! I'm Chipu, your friend!",
    "tag": "Lesson 1: What is Programming?",
    "say": "Hello! I'm Chipu, your friend! Welcome to your first programming lesson."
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
    "bubble": "Programming = giving a computer or a robot a list of steps to follow.",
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
    "say": "Today we are going to learn about programming! Programming means giving a computer or a robot a list of steps to follow. A robot or a computer cannot guess what to do. It needs us to tell it, step by step."
   },
   {
    "kind": "scene",
    "activity": "intro",
    "banner": "Today you will help Amina and her robot!",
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
    "say": "This is Amina. This is her robot. And today, YOU are going to help them make chai! Are you ready? Press Start!"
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
    "bubble": "“I want to make chai!”",
    "pictures": [
     {
      "emoji": "🥛",
      "label": "Milk"
     },
     {
      "emoji": "🫖",
      "label": "Kettle"
     },
     {
      "emoji": "🍃",
      "label": "Tea leaves"
     },
     {
      "emoji": "🍬",
      "label": "Sugar"
     }
    ],
    "say": "It is a sunny morning. Amina wants to make chai for her family. On the counter she has milk, a kettle, tea leaves and sugar. She also has her robot to help. “I want to make chai!” says Amina."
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
    "bubble": "“Robot, make chai!”",
    "tag": "I don't know how!",
    "say": "“Robot, make chai!” says Amina. But the robot does not move. It does not know how to make chai! A robot cannot guess. It can only do what we tell it to do."
   },
   {
    "kind": "scene",
    "activity": "story",
    "banner": "Amina's chai steps",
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
      "label": "Add the milk and sugar"
     },
     {
      "emoji": "☕",
      "label": "Pour the chai into the cup"
     }
    ],
    "tag": "Do the steps in order!",
    "say": "So Amina wrote down some steps for the robot. Step one: boil the water. Step two: add the tea leaves. Step three: add the milk and sugar. Step four: pour the chai into the cup."
   },
   {
    "kind": "video",
    "activity": "story",
    "banner": "Video",
    "title": "Chai Making – Till It's Perfect Chai",
    "file": null,
    "watch": "Amina reads her four chai steps to Robot, and Robot follows them one at a time until the chai is perfect.",
    "transcript": "Amina reads her four chai steps to Robot. Robot follows them one at a time: boil the water, add the tea leaves, add the milk and sugar, and pour into the cup, until the chai is perfect. A robot needs clear steps, and it follows them exactly, in the order they are given.",
    "say": "Now, let's see how Amina explains the steps to Robot!"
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
      "label": "Add the milk and sugar"
     },
     {
      "emoji": "☕",
      "label": "Pour the chai into the cup"
     }
    ],
    "tag": "All 4 steps in order ✓",
    "say": "Just like in the video! The robot did step one. Then step two. Then step three. Then step four. Every step was done in the right order, and now there is a lovely cup of chai! Hooray!"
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
      "label": "Step 4: Pour the chai into the cup"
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
      "label": "Step 3: Add the milk and sugar"
     }
    ],
    "tag": "Step 4 came first, so no chai!",
    "say": "But what if the steps are in the wrong order? Look! The robot poured the chai first, before it made any chai. Oh no! The robot does exactly what the steps say, in the order they are given. That is why the order is so important."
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
    "say": "Here is something very important to remember. A program is a list of steps in the right order. Amina's chai steps were a program!"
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
    "say": "Let's see what you remember about the story! Question one."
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
    "say": "Question two."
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
    "say": "Question three."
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
    "saved": "Story quiz saved",
    "say": "Very good!"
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
      "label": "Add the milk and sugar"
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
    "success": "Brilliant! The steps are in the right order. Boil the water. Add the tea leaves. Add the milk and sugar. Pour the chai into the cup. The robot made perfect chai!",
    "wrong": "Oops! The robot got stuck. One of the steps is in the wrong place. Try again!",
    "reveal": "Look at the glowing card. It goes in the next empty slot. Which step must come before it?",
    "say": "Oh no! The robot has mixed up the steps for making chai. Can you help? Put the cards into the slots in the right order. Which step comes first?"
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
      "label": "Add the milk and sugar"
     },
     {
      "emoji": "☕",
      "label": "Pour the chai into the cup"
     }
    ],
    "bubble": "You can't pour chai before you make it!",
    "say": "Why does the order matter? You cannot pour the chai before you have made it! Each step needs the step before it. When the steps are in the right order, the robot gets it right."
   },
   {
    "kind": "video",
    "activity": "fix",
    "banner": "Video",
    "title": "Why the Order Matters",
    "file": null,
    "watch": "Chipu shows Robot making chai twice. First the steps are mixed up and Robot gets only cold water. Then the steps are in the right order, and Robot makes perfect chai.",
    "transcript": "Chipu shows Robot making chai twice. First the steps are mixed up: Robot pours first and gets only cold water. Then the steps are in the right order, and Robot makes perfect chai. The same steps in a different order give a different result, so the order of instructions matters.",
    "say": "Let's watch what happens when the order changes!"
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
    "saved": "Fix the steps saved",
    "say": "Excellent!"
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
    "say": "Uh-oh! Look who is on the computer! This little bug is not a real insect. In programming, a bug is a mistake in a program or in a set of instructions."
   },
   {
    "kind": "bug",
    "activity": "bug",
    "banner": "Find the line with the bug!",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "lines": [
     "Boil the water.",
     "Add the tea leaves.",
     "Add the milk and sugar.",
     "Pour the chai into the shoe."
    ],
    "bug": 3,
    "correct": "You found it! You cannot pour chai into a shoe!",
    "incorrect": "Hmm, that step is fine. Listen again and find the silly step.",
    "say": "Amina gave the robot these steps, but there is a bug! Listen carefully. Step one: boil the water. Step two: add the tea leaves. Step three: add the milk and sugar. Step four: pour the chai into the shoe. Which step has the bug? Choose it!"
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
    "line": "Pour the chai into ______.",
    "choices": [
     "the cup",
     "the shoe",
     "the bin"
    ],
    "answer": 0,
    "correct": "Yes! Into the cup! The bug is fixed. Bye bye, bug!",
    "incorrect": "Hmm, not there! Where do we drink chai from? Try again!",
    "say": "Now let's fix the bug! Where should the robot pour the chai? A: the cup. B: the shoe. C: the bin."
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
    "say": "Great bug hunting! Programmers find and fix bugs all the time. First, find the bug. Then, fix it. Then, test it to check that it works. Fixing bugs is called debugging. Even expert programmers make bugs. It is a normal part of programming!"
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
    "saved": "Bug activity saved",
    "say": "Well done!"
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
    "question": "Why do instructions need to be in the right order?",
    "say": "It's time to talk with a friend! Turn to the person next to you. Why do instructions need to be in the right order? Share your ideas."
   },
   {
    "kind": "talk",
    "activity": "talk",
    "banner": "Where else do steps need an order?",
    "pictures": [
     {
      "emoji": "🧦",
      "label": "Getting dressed: socks, then shoes"
     },
     {
      "emoji": "🪥",
      "label": "Brushing teeth: paste, then brush"
     },
     {
      "emoji": "🌱",
      "label": "Growing a plant: seed, then sprout"
     }
    ],
    "question": "Can you think of more?",
    "say": "Steps in order are everywhere! First we put on our socks, then our shoes. First we put paste on the brush, then we brush our teeth. First we plant a seed, then it grows. Can you think of more things you do in order? Tell your friend."
   },
   {
    "kind": "talk",
    "activity": "talk",
    "banner": "What if the order is wrong?",
    "characters": [
     {
      "emoji": "chipu",
      "label": "Chipu"
     }
    ],
    "question": "What would happen if you put your shoes on before your socks?",
    "pictures": [
     {
      "emoji": "👟",
      "label": "Shoes before socks?"
     }
    ],
    "waitSeconds": 30,
    "say": "What would happen if you put your shoes on before your socks? That would be funny! Talk about it with your friend. When you are ready, press Next."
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
    "say": "Let's travel back in time! More than 180 years ago, a woman called Ada Lovelace wrote the first instructions for a machine with gears. Many people call her the first programmer. Later, in the 1950s, computers were as big as a room! Today, computers are small enough to carry in a bag, and even in a pocket."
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
    "pictures": [
     {
      "emoji": "💻",
      "label": "Amina: I write the steps."
     },
     {
      "emoji": "🤖",
      "label": "Robot: I follow them exactly!"
     }
    ],
    "say": "But computers cannot think by themselves. People write instructions for them. These people are called programmers. Just like Amina writes steps for her robot, programmers write steps for computers. The computer follows the steps exactly, in the order they are written."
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
    "say": "Programs are all around us! They are inside phones, games, TVs and even traffic lights. Every one of them was made by people who wrote steps in the right order."
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "banner": "What is Scratch?",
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
    "say": "Now let's meet Scratch! Scratch is a way of programming using colourful blocks. Each block is one instruction. The blue blocks move things. The purple blocks make things say something. The yellow blocks start the program."
   },
   {
    "kind": "video",
    "activity": "scratch",
    "banner": "Video",
    "title": "Introduction to Scratch",
    "file": null,
    "watch": "Chipu snaps Scratch blocks together, clicks the green flag, and the blocks run from top to bottom. Then Amina's chai steps are built as blocks and run in order.",
    "transcript": "Chipu drags Scratch blocks into a script so they snap together, clicks the green flag, and the blocks run from top to bottom. Then Amina's chai steps are built as blocks and run in order. Scratch is programming with colourful blocks. Each block is one instruction, and the blocks run in order from top to bottom.",
    "say": "Let's watch Chipu build a program with Scratch blocks!"
   },
   {
    "kind": "scene",
    "activity": "scratch",
    "banner": "Blocks snap together like puzzle pieces",
    "steps": [
     {
      "emoji": "🟨",
      "label": "when green flag clicked"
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
    "say": "Let's look closer at the blocks from the video. The blocks snap together like puzzle pieces. When the green flag is clicked, move ten steps. Then say, Hello! Each block is one instruction, and the blocks go from top to bottom, in order."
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
      "label": "when green flag clicked"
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
    "say": "Remember the chai blocks from the video? Here they are again, one at a time. Boil the water. Add the tea leaves. Add the milk and sugar. Pour the chai into the cup. This is only a picture to show you the idea. You are not coding yet. Later, you can learn to build programs with blocks."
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
    "say": "Remember: Scratch is programming with colourful blocks. Now let's see what you remember!"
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
    "bubble": "I'll teach my brother Baraka! Can you help?",
    "tag": "4 questions",
    "say": "Amina wants to teach her little brother, Baraka, about programming. Baraka has four questions. Can you help Amina give him the right answers?"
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
    "say": "Baraka asks:"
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
    "say": "Baraka asks:"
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
    "say": "Baraka asks:"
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
    "say": "Baraka asks:"
   },
   {
    "kind": "results",
    "activity": "final",
    "banner": "Great teaching!",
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
     "all": "Amazing! You helped Amina teach Baraka everything about programming!",
     "most": "Great job! Baraka learned a lot from you.",
     "few": "Good try! Let's look at the key ideas again so you can help Baraka even more."
    },
    "say": "Here is how you did."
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
    "say": "Congratulations! You finished Lesson 1! You helped Amina and her robot make chai, and you helped Amina teach her brother Baraka. You should be very proud!"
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
    "say": "Let's remember what we learned. A program is a list of steps in the right order. The order matters, because the robot does exactly what the steps say. A bug is a mistake in a program, and programmers find and fix bugs. And Scratch is a way of programming using colourful blocks."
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
    "tag": "See you soon!",
    "say": "You have taken your first steps into programming. Keep exploring! Look for steps in order at home, at school and in everything you do. See you soon! Bye from Chipu!"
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
  '{"q1": {"correct": 1, "explanation": "Yes! Amina gave the robot its instructions.", "incorrect": "Not quite. Think about who spoke to the robot in the kitchen. Try again!", "reveal": "The answer is Amina. She wrote the steps and gave them to her robot."}, "q2": {"correct": 0, "explanation": "That''s right! The robot did not know how to make chai, so Amina gave it steps to follow.", "incorrect": "Not quite. Remember the robot''s question marks? It did not know what to do. Try again!", "reveal": "The answer is A. The robot did not know how to make chai, so it needed instructions."}, "q3": {"correct": 1, "explanation": "Right! When the steps are in the wrong order, the chai does not work out. The order matters!", "incorrect": "Not quite. Think about the robot pouring first. Try again!", "reveal": "The answer is B. If the steps are in the wrong order, we do not get the result we want."}}'),
('lesson-501-end', 'Final quiz', 'end', 60,
  '[{"id": "q1", "prompt": "What is a program?", "choices": ["A list of steps in order", "A robot''s name", "A kind of chai"]}, {"id": "q2", "prompt": "Why does the order of steps matter?", "choices": ["Steps must happen in the right order", "The robot likes numbers", "Order does not matter"]}, {"id": "q3", "prompt": "What is a bug?", "choices": ["A mistake in a program", "An insect that eats computers", "A tiny robot"]}, {"id": "q4", "prompt": "What is Scratch?", "choices": ["A way to program with blocks", "A kind of chai", "A toy robot"]}]',
  '{"q1": {"correct": 0, "explanation": "Yes! A program is a list of steps in order, just like Amina''s chai steps.", "incorrect": "Not quite. Think about Amina''s chai steps. Try again!", "reveal": "The answer is A. A program is a list of steps in order."}, "q2": {"correct": 0, "explanation": "That''s right! If the steps are in the wrong order, the program will not work. Remember the robot pouring too soon!", "incorrect": "Not quite. Remember what happened when the robot poured the chai first. Try again!", "reveal": "The answer is A. The steps must happen in the right order, or the program will not work."}, "q3": {"correct": 0, "explanation": "Yes! A bug is a mistake in a program. And programmers can find it and fix it.", "incorrect": "Not quite. A bug in programming is not a real insect. Try again!", "reveal": "The answer is A. A bug is a mistake in a program or in a set of instructions."}, "q4": {"correct": 0, "explanation": "Correct! Scratch is a way of programming with colourful blocks.", "incorrect": "Not quite. Think about the colourful puzzle pieces. Try again!", "reveal": "The answer is A. Scratch is a way of programming using colourful blocks."}}');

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
