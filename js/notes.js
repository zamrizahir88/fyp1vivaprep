/* Speaker notes for the presenter view (press P in the deck).
   t = planned start (minutes after 5:00 pm), d = planned minutes, n = what to say / do. */
window.TALK_START = { h: 17, m: 0 };   // 5:00 pm
window.SPEAKER_NOTES = {
  's-title': { t: 0, d: 2, n: [
    'Welcome. Introduce yourself in one breath: Senior Lecturer, FKTEN.',
    'Today is not about their project content. It is about how to SHOW it so examiners can give the marks they have earned.',
    'Ask them to take out their phones for the poll on the next slide.',
    'Before starting (hall test): open slide 14 (contrast) and press L to compare light and dark on the real projector; keep whichever reads better from the back row.'] },
  's-poll-start': { t: 2, d: 5, n: [
    'Ask them to scan the QR, rate confidence once, then type as many fears as they like.',
    'Set the minutes (default 2) and press Start. Results stay hidden; when time is up, open them yourself.',
    'Mood + fears: emoji counts on top, fears below (QR folds away; Show QR brings it back). Click an emoji to see only that group\'s fears.',
    'Confidence = chart, Fears = bubble wall, Word cloud = common words. Read 3–4 fears aloud and promise to answer them today.',
    'The confidence average is the "before" score; we compare at the end.'] },
  's-agenda': { t: 7, d: 2, n: [
    'Eight stops. Point out the rubric bar at the bottom: it lights up the criteria each slide helps them score.',
    'Cards are clickable if you need to jump.'] },
  's-div-rubric': { t: 9, d: 0.5, n: ['Section 1: know the rubric. You cannot hit a target you have never looked at.'] },
  's-rubric-glance': { t: 9.5, d: 3, n: [
    'Two examiners, each scores 100 rubric points → 10% each → the viva is 20% of FYP1.',
    'A Knowledge depth 60 (6%), B Societal 10 (1%), C Oral 30 (3%) per examiner.',
    'Score 0 = "Not present". If it never appears, there is nothing to score.'] },
  's-rubric-explore': { t: 12.5, d: 6, n: [
    'Click 3–4 criteria: A4 (references), A5 (flowchart), B1 (societal), C6 (feedback).',
    'For each: what a 5 looks like vs a 1, then the tip.',
    'Ask: "Which of these did you forget in your proposal defence?"'] },
  's-golden': { t: 18.5, d: 3, n: [
    'Golden rule: not presented = not marked. Point at the magnifier: the examiner looks for evidence on screen.',
    'Three questions examiners try to answer: understand it? really did it? can defend it?',
    'Common zero traps: no SDG slide, no references, unreadable flowchart, results without discussion.'] },
  's-rubric-map': { t: 21.5, d: 3, n: [
    'Every criterion needs a home in the deck. Walk the table quickly.',
    'A1 and most of C are scored during delivery and Q&A, so prepare backup slides.'] },
  's-div-structure': { t: 24.5, d: 0.5, n: ['Section 2: a viva is a story. Problem → solution → proof → next steps.'] },
  's-structure': { t: 25, d: 3, n: [
    '12 parts, roughly 15–25 slides. Amber parts (problem, objectives, scope) must link one-to-one.',
    'Title slide checklist at the bottom: name, matric no., supervisor, programme, date, logo.',
    'One message per slide; more than about a minute → split it.'] },
  's-time': { t: 28, d: 2, n: [
    'Example budget for a 15-minute slot; tell them to check their own slot and scale it.',
    'Rehearse three times with a timer; know where you should be at minutes 5 and 10.'] },
  's-case': { t: 30, d: 2, n: [
    'Running case: FuzzyFishCare (ESP32 + Mamdani fuzzy, catfish pond water quality).',
    'Adapted from an FKTEN FYP1 project; the weak and best slides were designed for this talk.',
    'They will spot mistakes on each weak slide.'] },
  's-div-design': { t: 32, d: 0.5, n: ['Section 3: if they cannot read it, they cannot mark it (C2).'] },
  's-contrast': { t: 32.5, d: 3, n: [
    'Top row fails contrast; bottom row passes. The badge shows the real contrast ratio.',
    'Aim for 4.5 : 1 or more; projectors wash colours out.',
    'Colour is not the only signal: add labels or icons.'] },
  's-fonts': { t: 35.5, d: 3, n: [
    'Drag the font size and seat distance: show 14 pt fails from 8 m.',
    'Titles 32–44 pt, body 24–28 pt, never below 18 pt.',
    'Avoid script fonts, Comic Sans, ALL CAPS paragraphs.'] },
  's-design-flip': { t: 38.5, d: 4, n: [
    'Text, visuals, layout, animation in one slide. Ask the room to call out the fix before you flip each card.',
    'Stress: AI images only for concept art, never as results or prototype photos.',
    '"Flip all" at the end.'] },
  's-div-sections': { t: 42.5, d: 0.5, n: [
    'Section 4: each slide has How-to → Weak → Best tabs. Pressing → steps through them.',
    'On Weak, click to mark mistakes (click again to un-mark; Reset restores the slide; R reveals all).'] },
  's-wb-intro': { t: 43, d: 3.5, n: [
    'How-to: context → current practice → weakness → idea; real evidence; bridge to the problems.',
    'Weak: script font, textbook paragraph, "source: internet", "fuzzy is the best".',
    'Best: the title is a message; site-visit evidence; one sentence about the project.'] },
  's-wb-ps': { t: 46.5, d: 3.5, n: [
    'Problem chain: issue → evidence → impact → need.',
    'Weak: vague, disguised solution, blaming farmers, no evidence.',
    'Best: P1–P3 each with impact and source; these will map to O1–O3.'] },
  's-wb-obj': { t: 50, d: 4, n: [
    'Objectives and scope together: strong verbs, one objective per problem, honest scope.',
    'Read O1 aloud: "To design a Mamdani fuzzy inference system using pH, turbidity and TDS as inputs for water quality classification into four levels."',
    'Weak scope "monitors ALL parameters" invites hard questions. Best shows covered vs not covered and what moves to FYP2.'] },
  's-wb-lr': { t: 54, d: 4, n: [
    'Read everything, present the pattern: SoTA table grouped by approach, 2–3 key works, one-sentence gap.',
    'Weak: "1 of 10" slides, copied summary, unreadable figure, no gap.',
    'A4 score 5 needs >10 quality, recent references; full list goes in References.'] },
  's-wb-method': { t: 58, d: 3.5, n: [
    'Big picture first: block diagram, then flowchart and core design.',
    'Weak: giant copied flowchart, report figure number, a tool list.',
    'Best: sense → decide → act → display, WQI bands, and "why fuzzy?" (A2) before they ask.'] },
  's-flowchart': { t: 61.5, d: 3, n: [
    'Redrawn flowchart: all four WQI classes, each with its action.',
    'The loop goes back to a merge point on the arrow above "Read sensors", never into the side of a box.',
    'Walk it aloud as you would in the viva: "First the ESP32 reads… if WQI is below 70%…"'] },
  's-demo': { t: 64.5, d: 2, n: [
    'OPTIONAL — skip if behind time.',
    'A 30–60 s Wokwi/Blynk demo or a short video makes the method tangible; keep a recorded backup.',
    'Drag pH to 5 or turbidity up and show the status and action change. Sample input gives about 60% Medium (report: 55.72%).'] },
  's-wb-testdesign': { t: 66.5, d: 3, n: [
    'Test design before results: cases covering normal, borderline and extreme water.',
    'Each case: inputs, expected output, actual output, pass/fail. Show ~5; full 16 cases in backup.',
    'Weak: "tested many times, works well", raw serial screenshot, "100% accuracy" with no basis.'] },
  's-wb-results': { t: 69.5, d: 3, n: [
    'Every result needs a "so what?": show → explain → compare → link to an objective.',
    'Best: 16/16 headline, one worked example, discussion with an honest limitation.',
    'Weak: 7-pt table dump, unlabelled pie chart, "the system is working".'] },
  's-wb-soc': { t: 72.5, d: 3, n: [
    'B1 is 10 rubric points on its own.',
    'Cover societal, health & safety, legal/standards, cultural; each with a design response; then SDGs with meaning.',
    'Weak: logo wall and "supports SDG" scores 1–2.'] },
  's-wb-concl': { t: 75.5, d: 3, n: [
    'Close the loop: each objective with status and evidence; honest "partly achieved".',
    'FYP2 plan with a simple Gantt.',
    'End calmly: "Thank you. I welcome your questions." Not "ANY QUESTION???"'] },
  's-refs': { t: 78.5, d: 2.5, n: [
    'Main deck = summary; backup = full detail you can jump to when asked.',
    'Key MFs, the rule-base idea and main results MUST be in the main deck.',
    'References: if the list does not fit at ≥ 18 pt, use two slides rather than shrinking the font.'] },
  's-div-delivery': { t: 81, d: 0.5, n: ['Section 5: great slides delivered badly still lose marks (C1, C3, C4, C5).'] },
  's-voice': { t: 81.5, d: 3, n: [
    'Four body points on the picture: eye contact, open hands, stand tall, point at what you explain.',
    'Signpost every section: "Next, I will explain the methodology."',
    'Voice: volume for the back row, slower pace, pause instead of "erm".'] },
  's-delivery-flip': { t: 84.5, d: 3, n: [
    'Ask the room for each fix before flipping.',
    'Highlight: memorise the flow and the first 30 seconds, not a full script.'] },
  's-examiners': { t: 87.5, d: 2.5, n: [
    'Start on the monsters: the examiners in your head. Ask who feels this.',
    'Press → (or click the picture): they turn into the real panel. Reality: they want to see what you know.',
    'A question is a chance to score A1.'] },
  's-calm': { t: 90, d: 4, n: [
    'Do the breathing together: click Start breathing — in 4, hold 4, out 6. Two rounds.',
    'Rehearse for real: three runs, standing, out loud, timed; friends ask questions.',
    'Appearance (C5): formal, tidy, phone silent; follow any dress code.'] },
  's-div-qa': { t: 94, d: 0.5, n: ['Section 6: A1 alone is 10 rubric points. Q&A is where top marks are won.'] },
  's-qa-types': { t: 94.5, d: 3, n: [
    'Question types: clarify, justify, what-if, weakness, future work.',
    'LEAP: Listen, Evaluate (pause, rephrase), Answer in one sentence, Prove with data or a backup slide.',
    'The scene shows a good answer that points to a backup slide.'] },
  's-qa-tough': { t: 97.5, d: 3, n: [
    'Three scripts: you don\'t know (never bluff), critical feedback (thank, don\'t argue), mind goes blank (ask to repeat, breathe).',
    'C6 score 5: show what you already changed after supervisor feedback.'] },
  's-spinner': { t: 100.5, d: 6, n: [
    'Pick 2–3 volunteers. Spin, they answer in 30 s using LEAP.',
    'Praise a direct first sentence; coach the "prove" step.',
    'Cut to one volunteer if behind time.'] },
  's-div-tools': { t: 106.5, d: 0.5, n: ['Section 7: the tool does not make the slide, but the right tool makes it faster.'] },
  's-tools': { t: 107, d: 3, n: [
    'Canva and NotebookLM recommended; PowerPoint and Google Slides OK; Gamma for a quick draft; draw.io for diagrams.',
    'Workflow: digest → storyboard → diagrams → design → rehearse.',
    'AI rules: never invent data or references; explain every word; follow the AI policy.'] },
  's-dayof': { t: 110, d: 2, n: [
    'Timeline from the night before to after the viva.',
    'Tick items live; they can do the same tonight.'] },
  's-tracker': { t: 112, d: 2, n: [
    'Rubric self-check: one line per criterion. Ask them to scan the QR and tick on their phone tonight.',
    'Reset clears the ticks on this screen.'] },
  's-poll-end': { t: 114, d: 3, n: [
    'Same phones, new QR. Rate confidence again, then words for how they feel now.',
    'Set minutes and press Start. When time is up, open Before / after (change in average) or Mood + words.',
    'Words or Word cloud for the feelings.'] },
  's-takeaways': { t: 117, d: 2, n: [
    'Five things: every criterion visible; link P → O → method → result → conclusion; SoTA table + gap; design for the back row; rehearse + backup + LEAP.'] },
  's-thanks': { t: 119, d: 1, n: [
    'Thank them; QR to revisit the deck. Wish them all the best for the viva.',
    'Open the floor if time remains.'] }
};
