// Mind Over Mood, Second Edition (Greenberger & Padesky, 2016)
// Authentic CBT Worksheets, Guided Situation Prompts & Helpful Hints

export const WORKSHEET_CATEGORIES = [
  { id: 'all', label: 'All Worksheets' },
  { id: 'core', label: 'Core Situation & Thought Work' },
  { id: 'beliefs', label: 'Goals, Assumptions & Core Beliefs' },
  { id: 'moods', label: 'Anxiety, Anger, Guilt & Relapse' },
  { id: 'inventories', label: 'Mood Check-In Inventories' }
];

export const SITUATION_FINDER_INTENTS = [
  {
    id: 'distressing-moment',
    label: 'A distressing situation just happened',
    detail: 'Examine automatic thoughts, test the evidence, and build a balanced perspective.',
    recommendedIds: ['ws-9-2', 'ws-2-1', 'ws-10-3']
  },
  {
    id: 'problem-solve',
    label: 'My worry is real — I need a concrete plan',
    detail: 'Turn overwhelming problems into step-by-step actions and backup strategies.',
    recommendedIds: ['ws-10-2', 'ws-5-2', 'ws-16-2']
  },
  {
    id: 'anxious-avoiding',
    label: 'I feel anxious or keep avoiding something',
    detail: 'Rate anxiety symptoms, build a Fear Ladder, or test an anxious assumption.',
    recommendedIds: ['ws-14-4', 'ws-11-2', 'ws-14-1', 'ws-9-2']
  },
  {
    id: 'guilt-shame-anger',
    label: 'I feel stuck in anger, guilt, or shame',
    detail: 'Examine responsibility fairly, work toward forgiveness, or practice self-compassion.',
    recommendedIds: ['ws-15-7', 'ws-15-9', 'ws-15-4', 'ws-9-2']
  },
  {
    id: 'deep-pattern',
    label: 'I keep repeating the same deep belief or rule',
    detail: 'Uncover underlying "If… then…" rules and core beliefs with behavioral experiments.',
    recommendedIds: ['ws-12-2', 'ws-11-2', 'ws-12-9']
  },
  {
    id: 'weekly-checkin',
    label: 'I want to measure my depression or anxiety this week',
    detail: 'Score the Mind Over Mood symptom inventories and track patterns over time.',
    recommendedIds: ['ws-13-1', 'ws-14-1', 'ws-16-2']
  }
];

export const COMMON_MOODS = [
  { name: 'Sad', group: 'depression' },
  { name: 'Depressed', group: 'depression' },
  { name: 'Hopeless', group: 'depression' },
  { name: 'Anxious', group: 'anxiety' },
  { name: 'Nervous', group: 'anxiety' },
  { name: 'Scared', group: 'anxiety' },
  { name: 'Overwhelmed', group: 'anxiety' },
  { name: 'Angry', group: 'anger' },
  { name: 'Frustrated', group: 'anger' },
  { name: 'Irritated', group: 'anger' },
  { name: 'Guilty', group: 'guilt' },
  { name: 'Ashamed', group: 'shame' },
  { name: 'Embarrassed', group: 'shame' },
  { name: 'Hurt', group: 'depression' },
  { name: 'Lonely', group: 'depression' }
];

// Exact textbook mood-specific prompts from Worksheet 9.2 (p. 114)
export const MOOD_SPECIFIC_THOUGHT_PROMPTS = {
  general: [
    'What was going through my mind just before I started to feel this way?',
    'What images or memories do I have in this situation?'
  ],
  depression: [
    'What does this mean about me? My life? My future?'
  ],
  anxiety: [
    'What am I afraid might happen?',
    'What is the worst that could happen?'
  ],
  anger: [
    'What does this mean about how the other person(s) feel(s)/think(s) about me?',
    'What does this mean about the other person(s) or people in general?'
  ],
  guilt: [
    'Did I break rules, hurt others, or not do something I should have done? What do I think about myself that I did this or believe I did it?'
  ],
  shame: [
    'What does this mean about how the other person(s) feel(s)/think(s) about me?',
    'Did I break rules, hurt others, or not do something I should have done? What do I think about myself that I did this or believe I did it?'
  ]
};

// Exact 12 Helpful Hints from Chapter 8, p. 75
export const COL5_COUNTER_EVIDENCE_HINTS = [
  'Have I had any experiences or is there any information that suggests that this thought is not completely true all the time?',
  'If my best friend or someone I loved had this thought, what would I tell them?',
  'If my best friend or someone who cares about me knew I was thinking this thought, what would they say to me? What factual evidence would they point out?',
  'Are there any small pieces of information that contradict my hot thought that I might be ignoring or discounting as not important?',
  'Are there any strengths or qualities I have that I am ignoring? What are they? How might they help in this situation?',
  'Are there any positives in this situation that I am ignoring? Is there any information that suggests there might be a positive outcome?',
  'Have I been in this type of situation before? What happened? What have I learned from prior experiences that could help me understand this situation differently?',
  'When I am not feeling this way, do I think about this type of situation any differently? What factual information do I focus on?',
  'When I have felt this way in the past, what did I think about that helped me feel better?',
  'Five years from now, if I look back at this situation, will I look at it any differently? Will I focus on any different part of my experience?',
  'Am I jumping to any conclusions in columns 3 and 4 that are not completely justified by the facts?',
  'Am I blaming myself for something over which I do not have complete control? What facts reflect a more fair, compassionate, or kind view of my responsibility?'
];

// Exact Helpful Hints from Chapter 9, p. 100
export const COL6_BALANCED_THOUGHT_HINTS = [
  'Based on the evidence listed in columns 4 and 5, is there an alternative or balanced way of thinking about or understanding this situation?',
  'Write one statement summarizing all the evidence that supports your hot thought (column 4), and another summarizing all the evidence that does not support it (column 5). Combine them with the word "and".',
  'If someone I cared about was in this situation, had these thoughts, and had this information available, what alternative view(s) would I suggest?',
  'If someone who cares about me knew I had my hot thought(s), what might they say is another way of understanding this situation?',
  'If my hot thought is supported: what is the worst outcome, the best outcome, and the most likely outcome?'
];

// Exact Skills from Worksheet 16.1 (pp. 282-285)
export const MOM_SKILLS_CHECKLIST = [
  { group: 'Core Skills', items: [
    'Notice interactions among thoughts, moods, behaviors, physical reactions, and environment (Ch. 2)',
    'Identify moods and rate intensity 0–100% (Ch. 4)',
    'Complete a 7-column Thought Record (Ch. 6–9)',
    'Gather more evidence to strengthen new thoughts (Ch. 10)',
    'Make an Action Plan to solve a real problem (Ch. 10)',
    'Practice acceptance of life situations, thoughts, and moods (Ch. 10)',
    'Test "If… then…" underlying assumptions with behavioral experiments (Ch. 11)',
    'Record daily evidence for a new core belief (Ch. 12)',
    'Practice gratitude journal, expressing gratitude, and acts of kindness (Ch. 12)'
  ]},
  { group: 'Depression Skills', items: [
    'Rate depression symptoms periodically (Ch. 13)',
    'Use an Activity Record / Activity Schedule for pleasure, mastery & values (Ch. 13)',
    'Do valued activities even when I do not feel like it (Ch. 13)',
    'Notice and enjoy small positive experiences (Ch. 13)'
  ]},
  { group: 'Anxiety Skills', items: [
    'Rate anxiety symptoms and recognize avoidance & safety behaviors (Ch. 14)',
    'Build and climb a Fear Ladder to face fears gradually (Ch. 14)',
    'Practice breathing, progressive muscle relaxation, or calming imagery (Ch. 14)',
    'Use mindfulness and acceptance to manage anxiety (Ch. 14)'
  ]},
  { group: 'Anger, Guilt & Shame Skills', items: [
    'Recognize early warning signs of anger and take timeouts (Ch. 15)',
    'Use assertive communication and practice forgiveness (Ch. 15)',
    'Use a Responsibility Pie to assess guilt/shame fairly (Ch. 15)',
    'Make reparations when appropriate and practice self-forgiveness (Ch. 15)'
  ]}
];

export const DEPRESSION_INVENTORY_ITEMS = [
  'Sad or depressed mood',
  'Feelings of guilt',
  'Irritable mood',
  'Less interest or pleasure in usual activities',
  'Withdrawing from or avoiding people',
  'Finding it harder than usual to do things',
  'Seeing myself as worthless',
  'Trouble concentrating',
  'Difficulty making decisions',
  'Suicidal thoughts',
  'Recurrent thoughts of death',
  'Spending time thinking about a suicide plan',
  'Low self-esteem',
  'Seeing the future as hopeless',
  'Self-critical thoughts',
  'Tiredness or loss of energy',
  'Significant weight loss or decrease in appetite (do not include weight loss from a diet plan)',
  'Change in sleep pattern — difficulty sleeping or sleeping more or less than usual',
  'Decreased sexual desire'
];

export const ANXIETY_INVENTORY_ITEMS = [
  'Feeling nervous',
  'Worrying',
  'Trembling, twitching, feeling shaky',
  'Muscle tension, muscle aches, muscle soreness',
  'Restlessness',
  'Tiring easily',
  'Shortness of breath',
  'Rapid heartbeat',
  'Sweating not due to the heat',
  'Dry mouth',
  'Dizziness or light-headedness',
  'Nausea, diarrhea, or stomach problems',
  'Increase in urge to urinate',
  'Flushes (hot flashes) or chills',
  'Trouble swallowing or "lump in throat"',
  'Feeling keyed up or on edge',
  'Being quick to startle',
  'Difficulty concentrating',
  'Trouble falling or staying asleep',
  'Irritability',
  'Avoiding places where I might be anxious',
  'Thoughts of danger',
  'Seeing myself as unable to cope',
  'Thoughts that something terrible will happen'
];

export const WORKSHEETS = [
  // 1. WORKSHEET 9.2 — THOUGHT RECORD (Flagship 7-Column)
  {
    id: 'ws-9-2',
    code: 'Worksheet 9.2',
    title: 'Thought Record (7-Column)',
    shortTitle: 'Thought Record',
    chapter: 'Chapters 6–9',
    pages: 'pp. 114–115',
    category: 'core',
    featured: true,
    orientation: 'landscape',
    whenToUse: 'Use whenever you notice a strong distressing mood in a specific situation and want to uncover your hot thought, examine factual evidence, and form a balanced perspective.',
    summary: 'The signature 7-column Mind Over Mood worksheet: Situation → Moods → Automatic & Hot Thoughts → Evidence For → Evidence Against → Alternative/Balanced Thoughts → Re-rated Moods.',
    steps: [
      {
        id: 'situation',
        title: 'Describe the Situation',
        columnLabel: 'Column 1 · Situation',
        instruction: 'Anchor the moment with concrete, observable details—just like a camera recording the scene.',
        fields: [
          { id: 'sit_when', type: 'text', label: 'When was it?', placeholder: 'e.g., Sunday evening around 9:00 p.m.' },
          { id: 'sit_where', type: 'text', label: 'Where were you?', placeholder: 'e.g., Driving home from my daughter’s house' },
          { id: 'sit_who', type: 'text', label: 'Who were you with?', placeholder: 'e.g., My wife (after spending the day with my daughter, son-in-law, and grandchildren)' },
          { id: 'sit_what', type: 'textarea', label: 'What were you doing or what happened?', placeholder: 'Describe what was happening right before you noticed the mood shift…', rows: 3 }
        ]
      },
      {
        id: 'moods',
        title: 'Identify & Rate Your Moods',
        columnLabel: 'Column 2 · Moods',
        instruction: 'Describe each mood in a single word and rate its intensity from 0% (none) to 100% (most intense ever). Mark the main mood you want to examine.',
        fields: [
          { id: 'moods', type: 'moods', label: 'Moods experienced in this situation' }
        ]
      },
      {
        id: 'thoughts',
        title: 'Capture Automatic Thoughts & Hot Thought',
        columnLabel: 'Column 3 · Automatic Thoughts (Images)',
        instruction: 'Use the general and mood-specific questions below to capture the exact thoughts or images running through your mind. Then mark the single "Hot Thought" carrying the strongest emotional charge.',
        fields: [
          { id: 'thoughts', type: 'thoughtList', label: 'Automatic thoughts & mental images' }
        ]
      },
      {
        id: 'evidence_for',
        title: 'Evidence Supporting the Hot Thought',
        columnLabel: 'Column 4 · Evidence That Supports the Hot Thought',
        instruction: 'Write factual evidence that supports your hot thought. Stick to courtroom-style facts rather than interpretations or mind-reading (Worksheet 8.1, p. 72).',
        helpfulHints: [
          'What objective facts—things a video camera or neutral observer would confirm—support this hot thought?',
          'Watch out for interpretations disguised as facts (e.g., "They ignored me" vs. "We talked for 15 minutes and then they played outside").',
          'If you notice a mind-reading assumption ("She thinks I’m boring"), rewrite only what was actually said or done.'
        ],
        fields: [
          {
            id: 'evidence_for',
            type: 'promptedList',
            label: 'Factual evidence that supports the hot thought',
            placeholder: 'Write one factual observation or experience…',
            prompts: [
              'What specific events, words, or facts actually occurred that support this thought?',
              'What concrete past experiences seem to back this up?'
            ]
          }
        ]
      },
      {
        id: 'evidence_against',
        title: 'Evidence That Does Not Support the Hot Thought',
        columnLabel: 'Column 5 · Evidence That Does Not Support the Hot Thought',
        instruction: 'Tap any of the textbook’s 12 Helpful Hints (p. 75) below to spark counter-evidence. You do not need to answer all of them—choose the 2 to 5 questions that unlock a wider view.',
        fields: [
          {
            id: 'evidence_against',
            type: 'promptedList',
            label: 'Factual evidence that does NOT support the hot thought',
            placeholder: 'Write one fact, exception, or alternative observation…',
            prompts: COL5_COUNTER_EVIDENCE_HINTS
          }
        ]
      },
      {
        id: 'balanced',
        title: 'Craft Alternative or Balanced Thoughts',
        columnLabel: 'Column 6 · Alternative / Balanced Thoughts',
        instruction: 'Review columns 4 and 5 together. Create a realistic, believable thought that accounts for ALL the evidence—not forced positive thinking. Rate how strongly you believe it (0–100%).',
        helpfulHints: COL6_BALANCED_THOUGHT_HINTS,
        fields: [
          { id: 'balanced_thoughts', type: 'balancedList', label: 'Alternative / balanced thoughts & belief ratings' }
        ]
      },
      {
        id: 'rerate',
        title: 'Re-Rate Your Moods Now',
        columnLabel: 'Column 7 · Rate Moods Now',
        instruction: 'Now that you have examined all the evidence and written your balanced thought(s), re-rate each mood from Column 2 (0–100%) and add any new moods you notice.',
        fields: [
          { id: 'moods_after', type: 'moodRerate', label: 'Current mood intensity ratings' }
        ]
      }
    ],
    sampleData: {
      sit_when: 'November 5, 9:00 p.m.',
      sit_where: 'Driving home from my daughter’s house',
      sit_who: 'My wife (after spending the day with my daughter, son-in-law, and two grandchildren)',
      sit_what: 'Reflecting on the family visit while driving home after dinner.',
      moods: [
        { id: 'm1', name: 'Sad', rating: 80, focus: true, group: 'depression' },
        { id: 'm2', name: 'Lonely', rating: 65, focus: false, group: 'depression' }
      ],
      thoughts: [
        { id: 't1', text: 'They all would have had a better time if I hadn’t been there today.', hot: false, prompt: 'What was going through my mind just before I started to feel this way?' },
        { id: 't2', text: 'They didn’t pay any attention to me all day.', hot: false, prompt: 'What was going through my mind just before I started to feel this way?' },
        { id: 't3', text: 'The kids and grandkids don’t need me any more.', hot: true, prompt: 'What does this mean about me? My life? My future?' }
      ],
      evidence_for: [
        { id: 'ef1', text: 'My daughter no longer asks me to fix things around the house as often as she used to.' },
        { id: 'ef2', text: 'My grandchildren spent most of the afternoon playing video games with their friends instead of sitting with me.' }
      ],
      evidence_against: [
        { id: 'ea1', text: 'My daughter asked my advice about her new job offer during lunch.', prompt: 'Are there any small pieces of information that contradict my hot thought?' },
        { id: 'ea2', text: 'Both grandchildren hugged me warmly when we arrived and invited me to their soccer game next Saturday.', prompt: 'Are there any positives in this situation that I am ignoring?' },
        { id: 'ea3', text: 'They called twice last week just to check in and invite us over for dinner.', prompt: 'Have I had any experiences that suggest this thought is not completely true all the time?' }
      ],
      balanced_thoughts: [
        { id: 'bt1', text: 'Even though my children and grandchildren don’t need me in the same ways they used to, they still seem to enjoy being with me and asked for my advice a few times. They paid attention to me, although the attention is different than when they were younger.', belief: 85 }
      ],
      moods_after: [
        { id: 'm1', name: 'Sad', rating: 30, originalRating: 80 },
        { id: 'm2', name: 'Lonely', rating: 25, originalRating: 65 },
        { id: 'm3', name: 'Hopeful', rating: 50, isNew: true }
      ]
    }
  },

  // 2. WORKSHEET 2.1 — UNDERSTANDING MY PROBLEMS (FIVE-PART MODEL)
  {
    id: 'ws-2-1',
    code: 'Worksheet 2.1',
    title: 'Understanding My Problems (Five-Part Model)',
    shortTitle: 'Five-Part Model',
    chapter: 'Chapter 2',
    pages: 'pp. 14–15',
    category: 'core',
    featured: true,
    orientation: 'portrait',
    whenToUse: 'Use as a starting point to untangle an overwhelming life situation into five connected parts so you can spot the smallest change that creates the biggest relief.',
    summary: 'Maps how your Environment/Situations, Thoughts, Moods, Behaviors, and Physical Reactions interact with one another.',
    steps: [
      {
        id: 'env',
        title: 'Environment & Life Situations',
        columnLabel: 'Part 1 · Environment / Life Changes / Situations',
        instruction: 'Describe recent changes, stressful events, or ongoing life circumstances connected to what you are facing.',
        helpfulHints: [
          'What recent changes have there been in my life (positive as well as negative)?',
          'What have been the most stressful events for me in the past year? Three years? Five years? In childhood?',
          'Do I experience any long-term or ongoing challenges (health, financial, work, relationship, or social pressures)?'
        ],
        fields: [
          { id: 'environment', type: 'textarea', label: 'What situations, changes, or ongoing challenges are happening in your life?', placeholder: 'e.g., Increased workload after a team reorganization, less time with family, sleep disrupted…', rows: 4 }
        ]
      },
      {
        id: 'physical',
        title: 'Physical Reactions',
        columnLabel: 'Part 2 · Physical Reactions',
        instruction: 'Notice what is happening in your body when this problem is active.',
        helpfulHints: [
          'Consider general changes in energy level, appetite, pain levels, and sleep.',
          'Consider occasional symptoms such as muscle tension, tiredness, rapid heartbeat, stomachaches, sweating, dizziness, or breathing difficulties.'
        ],
        fields: [
          { id: 'physical', type: 'textarea', label: 'What physical symptoms or bodily reactions are you experiencing?', placeholder: 'e.g., Tight shoulders and jaw, waking up at 3 a.m., low afternoon energy, tight chest…', rows: 4 }
        ]
      },
      {
        id: 'moods',
        title: 'Moods',
        columnLabel: 'Part 3 · Moods',
        instruction: 'Use single words to describe your most frequent or troubling moods in this situation.',
        helpfulHints: [
          'Try single-word mood labels: sad, nervous, angry, guilty, ashamed, exhausted, hopeless, irritable, overwhelmed.'
        ],
        fields: [
          { id: 'moods', type: 'moods', label: 'Most frequent or troubling moods (0–100%)' }
        ]
      },
      {
        id: 'behaviors',
        title: 'Behaviors',
        columnLabel: 'Part 4 · Behaviors',
        instruction: 'Behaviors include both the things you do AND the things you avoid doing.',
        helpfulHints: [
          'What behaviors are connected to my moods at work, at home, with friends, or by myself?',
          'What have I started doing more of (e.g., checking email constantly, trying to be perfect, snapping at people)?',
          'What have I stopped doing or started avoiding?'
        ],
        fields: [
          { id: 'behaviors', type: 'textarea', label: 'What are you doing (or avoiding doing) in response to these moods?', placeholder: 'e.g., Working late every night, skipping gym workouts, avoiding phone calls from friends…', rows: 4 }
        ]
      },
      {
        id: 'thoughts',
        title: 'Thoughts',
        columnLabel: 'Part 5 · Thoughts',
        instruction: 'Capture the recurring thoughts, predictions, images, or memories tied to your strongest moods.',
        helpfulHints: [
          'When I have strong moods, what thoughts do I have about myself? Other people? My future?',
          'What thoughts interfere with doing the things I would like to do or think I should do?',
          'What images or memories come into my mind?'
        ],
        fields: [
          { id: 'thoughts', type: 'textarea', label: 'What thoughts, images, or beliefs run through your mind?', placeholder: 'e.g., "If I slow down, everything will fall apart." "I’m failing at work and at home."', rows: 4 },
          { id: 'small_change', type: 'textarea', label: 'Reflection: What is one small positive change in any of these five areas that could help shift the others?', placeholder: 'Optional: e.g., Take a 20-minute walk at lunch and leave work on time twice this week.', rows: 3 }
        ]
      }
    ],
    sampleData: {
      environment: 'Two coworkers left last month and my workload doubled. Financial pressure from home repairs. Less daylight in winter.',
      physical: 'Tense neck and shoulders, frequent headaches, waking up at 4 a.m. with racing heart, daytime fatigue.',
      moods: [
        { id: 'm1', name: 'Anxious', rating: 75, focus: true, group: 'anxiety' },
        { id: 'm2', name: 'Overwhelmed', rating: 80, focus: false, group: 'anxiety' },
        { id: 'm3', name: 'Irritable', rating: 60, focus: false, group: 'anger' }
      ],
      behaviors: 'Staying at desk through lunch, checking work email in bed, cancelling plans with friends, procrastinating on big reports.',
      thoughts: '“If I don’t catch every mistake, I’ll lose my job.” “Everyone else handles stress better than I do.” “I’ll never catch up.”',
      small_change: 'Stop checking email after 7 p.m. and discuss realistic project priorities with my manager on Monday.'
    }
  },

  // 3. WORKSHEET 10.2 — ACTION PLAN
  {
    id: 'ws-10-2',
    code: 'Worksheet 10.2',
    title: 'Action Plan',
    shortTitle: 'Action Plan',
    chapter: 'Chapter 10',
    pages: 'p. 125',
    category: 'core',
    featured: true,
    orientation: 'landscape',
    whenToUse: 'Use when factual evidence shows there is a real-world problem that needs solving, or when you want to break a meaningful personal change into concrete steps.',
    summary: 'Defines a specific goal, concrete steps, start times, anticipated obstacles, coping strategies, and progress notes.',
    steps: [
      {
        id: 'goal',
        title: 'Define Your Goal',
        columnLabel: 'Action Plan Goal',
        instruction: 'Identify a specific problem you want to address or change you want to make. Make your goal concrete and observable.',
        fields: [
          { id: 'goal', type: 'text', label: 'What is your specific goal?', placeholder: 'e.g., Reduce work overload and regain two evenings a week for rest' },
          { id: 'context', type: 'textarea', label: 'Situation or problem that prompted this Action Plan (optional)', placeholder: 'Briefly note why this goal matters right now…', rows: 3 }
        ]
      },
      {
        id: 'steps',
        title: 'Build Your Step-by-Step Action Rows',
        columnLabel: '5-Column Action Plan Table',
        instruction: 'For each action step, specify when you will begin, what problems might get in the way, how you will overcome those problems, and space to record your progress.',
        helpfulHints: [
          'Keep each action small and specific enough that you know clearly whether you completed it.',
          'Thinking ahead about obstacles ("Possible problems") dramatically increases follow-through!',
          'Include internal obstacles too (e.g., "I might feel anxious and put it off") alongside practical coping strategies.'
        ],
        fields: [
          {
            id: 'rows',
            type: 'actionRows',
            label: 'Action Plan Steps',
            columns: [
              { key: 'action', label: 'Actions to take', placeholder: 'Specific action step…' },
              { key: 'time', label: 'Time to begin', placeholder: 'Day / time…' },
              { key: 'problems', label: 'Possible problems', placeholder: 'What could get in the way?' },
              { key: 'strategies', label: 'Strategies to overcome problems', placeholder: 'If that happens, I will…' },
              { key: 'progress', label: 'Progress', placeholder: 'Notes / completed status…' }
            ]
          }
        ]
      }
    ],
    sampleData: {
      goal: 'Rebuild a consistent evening wind-down routine to improve sleep within two weeks',
      context: 'Checking work messages late at night leaves my mind racing and leads to 5 hours of sleep.',
      rows: [
        {
          id: 'r1',
          action: 'Set automatic Do Not Disturb on phone at 9:30 p.m. and charge phone outside the bedroom',
          time: 'Tonight, 9:00 p.m.',
          problems: 'Worry I might miss an urgent family call',
          strategies: 'Allow favorites/emergency contacts to bypass Do Not Disturb; buy a simple alarm clock',
          progress: 'Settings configured; alarm clock placed on nightstand'
        },
        {
          id: 'r2',
          action: 'Spend 10 minutes writing tomorrow’s top 3 priorities before closing my laptop',
          time: 'Weekdays at 5:45 p.m.',
          problems: 'Getting pulled into late messages and forgetting',
          strategies: 'Set a repeating 5:40 p.m. calendar chime labeled "Shutdown List"',
          progress: 'Completed 3 of 5 days so far'
        }
      ]
    }
  },

  // 4. WORKSHEET 10.3 — ACCEPTANCE
  {
    id: 'ws-10-3',
    code: 'Worksheet 10.3',
    title: 'Acceptance',
    shortTitle: 'Acceptance',
    chapter: 'Chapter 10',
    pages: 'p. 129',
    category: 'core',
    orientation: 'portrait',
    whenToUse: 'Use for external situations that cannot easily be changed or solved, or recurring internal thoughts and moods that fight back harder when you struggle against them.',
    summary: 'Guides you through Mind Over Mood’s Three Paths to Acceptance: Mindful Observation, Bigger Picture Perspective, and Moving Toward Values & Goals.',
    steps: [
      {
        id: 'setup',
        title: 'Name the Situation, Thoughts & Moods',
        columnLabel: 'Starting Point',
        instruction: 'Identify one external situation that cannot easily be changed, or recurring internal thoughts/moods where practicing acceptance might bring relief.',
        fields: [
          { id: 'situation', type: 'textarea', label: 'Situation (external circumstance or recurring internal experience)', placeholder: 'e.g., Chronic knee pain that limits running, or waiting for medical test results…', rows: 3 },
          { id: 'thoughts', type: 'textarea', label: 'Thoughts', placeholder: 'What thoughts come up around this situation?', rows: 3 },
          { id: 'moods', type: 'textarea', label: 'Moods', placeholder: 'e.g., Frustrated 80%, Sad 65%, Restless 70%', rows: 2 }
        ]
      },
      {
        id: 'path1',
        title: 'Path 1: Mindful, Nonjudgmental Observation',
        columnLabel: 'Path 1 · Observe Without Judging',
        instruction: 'Observe your thoughts and moods about this situation without judging, criticizing, or trying to change them. Be curious rather than critical. Notice if you get distracted or frustrated, and gently return attention.',
        fields: [
          { id: 'path1_notes', type: 'textarea', label: 'What do you notice when you watch these thoughts and moods curiously without fighting them?', placeholder: 'e.g., When I stop arguing with the frustration, it rises like a wave and then softens after a few minutes…', rows: 4 }
        ]
      },
      {
        id: 'path2',
        title: 'Path 2: See the Bigger Picture',
        columnLabel: 'Path 2 · Bigger Picture',
        instruction: 'Zoom out to see dimensions of your life beyond the distressing part of this experience.',
        helpfulHints: [
          'What are the benefits of accepting this rather than staying distressed?',
          'Are you focusing only on the negative parts and overlooking other dimensions?',
          'Are there aspects of the situation that counterbalance the negative parts?',
          'If you accept the distressing parts, can you enjoy or appreciate the rest of your experience more easily?'
        ],
        fields: [
          { id: 'path2_benefits', type: 'textarea', label: 'What are the benefits of accepting this rather than fighting it, and what positive/counterbalancing parts of the bigger picture exist?', placeholder: 'Describe the wider view and what opens up when you stop battling what cannot be changed…', rows: 4 }
        ]
      },
      {
        id: 'path3',
        title: 'Path 3: Live Toward Your Values & Goals',
        columnLabel: 'Path 3 · Values & Meaningful Goals',
        instruction: 'Sometimes fighting distress pulls us away from what matters most. Reconnect with a deeper value or goal.',
        fields: [
          { id: 'path3_value', type: 'textarea', label: 'a. What value or goal is more important and meaningful to you than your distress in this situation?', placeholder: 'e.g., Staying connected with my family, being outdoors, contributing meaningfully…', rows: 3 },
          { id: 'path3_skills', type: 'textarea', label: 'c. How can you use Mind Over Mood skills to manage this distress so you can move toward your values/goals?', placeholder: 'e.g., Use paced breathing, acknowledge the discomfort, and choose an adaptive activity like swimming or walking with friends…', rows: 3 },
          { id: 'path3_move', type: 'textarea', label: 'd. What small step can you take in the direction of your values while accepting the distress that is present?', placeholder: 'Describe one value-aligned step…', rows: 2 }
        ]
      },
      {
        id: 'learned',
        title: 'What I Learned',
        columnLabel: 'Summary Reflection',
        instruction: 'Whether you practiced Path 1, 2, or 3, capture your key takeaway from this acceptance exercise.',
        fields: [
          { id: 'learned', type: 'textarea', label: 'What have I learned from this exercise?', placeholder: 'Write down what shifted or became clearer…', rows: 4 }
        ]
      }
    ]
  },

  // 5. WORKSHEET 5.2 & 5.3 — GOALS, ADVANTAGES/DISADVANTAGES & STRENGTHS
  {
    id: 'ws-5-2',
    code: 'Worksheets 5.1–5.3',
    title: 'Goals, Advantages & Disadvantages, and Strengths',
    shortTitle: 'Goals & Pros/Cons',
    chapter: 'Chapter 5',
    pages: 'pp. 34–37',
    category: 'beliefs',
    orientation: 'portrait',
    whenToUse: 'Use when you feel mixed or ambivalent about making a life change and want to clarify measurable goals, weigh pros and cons, and list the personal strengths that will help you succeed.',
    summary: 'Combines Setting Goals (5.1), the 2×2 Advantages & Disadvantages Matrix (5.2), and What Will Help Me Reach My Goals (5.3).',
    steps: [
      {
        id: 'goal',
        title: 'Set a Clear, Measurable Goal',
        columnLabel: 'Worksheet 5.1 · Setting Goals',
        instruction: 'Write a change in your mood or life you hope to achieve. Make it something you can observe or measure.',
        fields: [
          { id: 'goal', type: 'text', label: 'My Goal', placeholder: 'e.g., Leave the house for social or outdoor activities at least three times per week' },
          { id: 'signs', type: 'textarea', label: 'Signs of Improvement (Worksheet 5.4): How will I know I am making progress?', placeholder: 'e.g., Lower anxiety scores, accepting invitations instead of cancelling, enjoying walks again…', rows: 3 }
        ]
      },
      {
        id: 'matrix',
        title: 'Weigh Advantages & Disadvantages',
        columnLabel: 'Worksheet 5.2 · 2×2 Decision Matrix',
        instruction: 'Honestly examine both sides of reaching your goal AND of keeping things the way they are.',
        fields: [
          { id: 'matrix', type: 'twoByTwo', label: 'Advantages and Disadvantages Matrix' }
        ]
      },
      {
        id: 'strengths',
        title: 'What Will Help Me Reach My Goal?',
        columnLabel: 'Worksheet 5.3 · Personal Resources & Strengths',
        instruction: 'List qualities, past successes, people, values, or skills that give you hope you can reach this goal.',
        helpfulHints: [
          'Consider past obstacles you have overcome and times you persisted until you succeeded.',
          'Include positive qualities (sense of humor, curiosity, willingness to learn), supportive people, spiritual beliefs, or health routines.'
        ],
        fields: [
          { id: 'resources', type: 'textarea', label: 'Strengths, experiences, supportive people, and values that will help me', placeholder: 'e.g., When I commit to something I follow through; my sister encourages me; I have overcome tough transitions before…', rows: 5 }
        ]
      }
    ]
  },

  // 6. WORKSHEET 11.2 — EXPERIMENTS TO TEST AN UNDERLYING ASSUMPTION
  {
    id: 'ws-11-2',
    code: 'Worksheets 11.1–11.2',
    title: 'Experiments to Test an Underlying Assumption',
    shortTitle: 'Behavioral Experiment',
    chapter: 'Chapter 11',
    pages: 'pp. 140–149',
    category: 'beliefs',
    featured: true,
    orientation: 'landscape',
    whenToUse: 'Use to test an unspoken "If… then…" rule driving perfectionism, avoidance, or people-pleasing by running real-world mini-experiments.',
    summary: 'Articulates your "If… then…" rule (11.1), designs 1–3 real-world experiments with predictions, obstacles, outcomes, and crafts a healthier Alternative Assumption (11.2).',
    steps: [
      {
        id: 'assumption',
        title: 'Identify Your "If… then…" Assumption',
        columnLabel: 'Worksheet 11.1 · Underlying Assumption',
        instruction: 'Complete the "If… then…" sentences for a behavior you keep doing (or avoiding) even when it causes distress.',
        helpfulHints: [
          'Example (Derrick): "If I hand in my project before it is perfect, then I’ll get criticized and never be considered for promotion."',
          'Example (Kelly): "If others know I am unemployed, then they will think I am a loser."',
          'Experiment types (p. 148): (1) Test whether "then…" always follows "If…", (2) Observe others to see if the rule applies to them, or (3) Do the opposite and see what happens.'
        ],
        fields: [
          { id: 'if_then', type: 'ifThen', label: 'Underlying Assumption ("If… then…")' }
        ]
      },
      {
        id: 'experiments',
        title: 'Design & Record Behavioral Experiments',
        columnLabel: 'Worksheet 11.2 · 6-Column Experiment Table',
        instruction: 'Plan one to three small experiments to test your assumption fairly. Fill in columns 1–4 before trying it, then record what actually happened and what you learned.',
        helpfulHints: [
          'In the Outcome column, ask: What happened compared to your predictions? Did anything unexpected happen? If things didn’t go as wanted, how well did you handle it?'
        ],
        fields: [
          {
            id: 'experiments',
            type: 'actionRows',
            label: 'Behavioral Experiments',
            columns: [
              { key: 'experiment', label: 'Experiment', placeholder: 'What will I do or observe?' },
              { key: 'predictions', label: 'Predictions', placeholder: 'What does my assumption predict will happen?' },
              { key: 'problems', label: 'Possible problems', placeholder: 'What might interfere?' },
              { key: 'strategies', label: 'Strategies to overcome problems', placeholder: 'How will I handle interference?' },
              { key: 'outcome', label: 'Outcome of experiment', placeholder: 'What actually happened vs. predicted?' },
              { key: 'learned', label: 'What have I learned?', placeholder: 'What does this show about my assumption?' }
            ]
          }
        ]
      },
      {
        id: 'alternative',
        title: 'Write Your Alternative Assumption',
        columnLabel: 'Alternative Assumption',
        instruction: 'Based on the real outcomes of your experiment(s), write a fairer, more flexible rule to live by.',
        fields: [
          { id: 'alternative_assumption', type: 'textarea', label: 'Alternative assumption that fits with the outcome(s) of my experiment(s)', placeholder: 'e.g., "Even if my work isn’t 100% flawless, colleagues still value my contributions and minor feedback helps me improve rather than ruining my career."', rows: 4 }
        ]
      }
    ],
    sampleData: {
      if_then: {
        if_part: 'I share a draft report before double-checking it five times',
        then_part: 'my manager will think I am sloppy and lose respect for me',
        if_not_part: 'spend hours polishing every single sentence',
        then_not_part: 'I will get harsh criticism',
        tested_statement: 'If I share a draft report before it is completely perfect, then my manager will think I am sloppy and lose respect for me.'
      },
      experiments: [
        {
          id: 'e1',
          experiment: 'Send the weekly summary after one careful proofread instead of four passes',
          predictions: 'Manager will point out glaring errors and seem annoyed or disappointed',
          problems: 'Strong urge to keep re-reading for another hour before clicking send',
          strategies: 'Set a 15-minute review timer; click send when timer ends and step away for water',
          outcome: 'Manager replied "Thanks, clear and helpful—let’s add one chart before Friday." No criticism at all.',
          learned: 'A solid, timely draft is actually valued; perfection wasn’t required for respect.'
        }
      ],
      alternative_assumption: 'If I submit thoughtful, well-checked work on time without chasing perfection, people appreciate my reliability and minor revisions are a normal part of collaboration.'
    }
  },

  // 7. WORKSHEETS 12.2–12.5 — DOWNWARD ARROW TECHNIQUE (CORE BELIEFS)
  {
    id: 'ws-12-2',
    code: 'Worksheets 12.2–12.5',
    title: 'Downward Arrow Technique & New Core Belief',
    shortTitle: 'Downward Arrow',
    chapter: 'Chapter 12',
    pages: 'pp. 160–165',
    category: 'beliefs',
    orientation: 'portrait',
    whenToUse: 'Use when a recent situation triggered an intense mood and you want to trace your surface automatic thought down to the absolute core belief beneath it.',
    summary: 'Uses chained "If this is true, what does this say or mean about…?" prompts for Self (12.2), Other People (12.3), or the World/My Life (12.4), then defines a New Core Belief (12.5).',
    steps: [
      {
        id: 'target',
        title: 'Choose Focus & Starting Situation',
        columnLabel: 'Starting Situation & Trigger Thought',
        instruction: 'Choose whether you want to explore core beliefs about yourself (12.2), other people (12.3), or the world/your life (12.4), and describe a recent situation tied to a strong mood.',
        fields: [
          { id: 'downward', type: 'downwardChain', label: 'Downward Arrow Exploration' }
        ]
      },
      {
        id: 'new_belief',
        title: 'Define a New Core Belief (Worksheet 12.5)',
        columnLabel: 'Worksheet 12.5 · New Core Belief',
        instruction: 'Once you uncover an absolute, all-or-nothing negative core belief (e.g., "I am unlovable" or "I am inadequate"), identify a realistic, compassionate new core belief you would like to strengthen.',
        helpfulHints: [
          'Negative core beliefs are usually brief, global, absolute statements ("I am worthless", "People can’t be trusted", "The world is dangerous").',
          'New core beliefs are realistic, balanced, and growth-oriented ("I am a worthwhile person even when I make mistakes", "Many people are trustworthy and kind").'
        ],
        fields: [
          { id: 'negative_core_belief', type: 'text', label: 'Negative Core Belief uncovered', placeholder: 'e.g., I am inadequate / I am unlovable' },
          { id: 'new_core_belief', type: 'text', label: 'New Core Belief I want to build', placeholder: 'e.g., I am capable and worthy of respect even when I am still learning' },
          { id: 'initial_evidence', type: 'textarea', label: 'Early evidence or small experiences that support this New Core Belief (Worksheet 12.6)', placeholder: 'List 2–3 small facts or experiences that already point toward your new core belief…', rows: 4 }
        ]
      }
    ]
  },

  // 8. WORKSHEET 12.9 — BEHAVIORAL EXPERIMENTS TO STRENGTHEN NEW CORE BELIEFS
  {
    id: 'ws-12-9',
    code: 'Worksheet 12.9',
    title: 'Behavioral Experiments to Strengthen New Core Beliefs',
    shortTitle: 'Strengthen Core Belief',
    chapter: 'Chapter 12',
    pages: 'p. 174',
    category: 'beliefs',
    orientation: 'portrait',
    whenToUse: 'Use once you have identified a New Core Belief and want to act "as if" it were true so real-life experiences build genuine confidence in it.',
    summary: 'Lists new belief-aligned behaviors, compares Old vs. New Core Belief predictions, records results with strangers and people you know, and captures lessons learned.',
    steps: [
      {
        id: 'belief',
        title: 'New Core Belief & Behaviors',
        columnLabel: 'Belief & Action Ideas',
        instruction: 'Write down the new core belief you want to strengthen and brainstorm 2–3 behaviors you would do if you already had confidence in it.',
        fields: [
          { id: 'core_belief', type: 'text', label: 'Core belief(s) I want to strengthen', placeholder: 'e.g., I am likable and people enjoy spending time with me' },
          { id: 'new_behaviors', type: 'textarea', label: 'Two or three new behaviors that fit with my new core belief (even if I feel reluctant to try them)', placeholder: '1. Make friendly small talk with a neighbor or barista\n2. Invite a coworker to grab coffee\n3. Share an honest opinion during group conversation', rows: 4 }
        ]
      },
      {
        id: 'predictions',
        title: 'Compare Old vs. New Predictions',
        columnLabel: 'Predictions',
        instruction: 'Before running your experiment, clearly write what your old core belief predicts versus what your new core belief predicts.',
        fields: [
          { id: 'old_prediction', type: 'textarea', label: 'My old core belief prediction', placeholder: 'e.g., They will seem annoyed, brush me off, or think I am awkward.', rows: 3 },
          { id: 'new_prediction', type: 'textarea', label: 'My new core belief prediction', placeholder: 'e.g., Most people will respond warmly or neutrally, and some may enjoy chatting.', rows: 3 }
        ]
      },
      {
        id: 'results',
        title: 'Record Results & What I Learned',
        columnLabel: 'Experiment Outcomes',
        instruction: 'Record what you did, who you did it with, what happened, and whether the results support your new core belief even partially.',
        fields: [
          { id: 'results_strangers', type: 'textarea', label: 'Results of my experiments with strangers (what you did, who with, what happened)', placeholder: 'Describe concrete outcomes…', rows: 3 },
          { id: 'results_known', type: 'textarea', label: 'Results of my experiments with people I know (what you did, who with, what happened)', placeholder: 'Describe concrete outcomes…', rows: 3 },
          { id: 'what_learned', type: 'textarea', label: 'What I learned (do the results support my new core beliefs even partially?)', placeholder: 'Summarize what the evidence shows…', rows: 3 },
          { id: 'future_experiments', type: 'textarea', label: 'Future experiments I want to do', placeholder: 'Next steps to keep strengthening this core belief…', rows: 3 }
        ]
      }
    ]
  },

  // 9. WORKSHEETS 14.4 & 14.5 — FEAR LADDER
  {
    id: 'ws-14-4',
    code: 'Worksheets 14.4–14.5',
    title: 'Fear Ladder (Making & Ordering My Fear Ladder)',
    shortTitle: 'Fear Ladder',
    chapter: 'Chapter 14',
    pages: 'pp. 238–239',
    category: 'moods',
    featured: true,
    orientation: 'portrait',
    whenToUse: 'Use when anxiety causes you to avoid situations, places, or conversations. Brainstorm avoided items and automatically arrange them into a step-by-step exposure ladder.',
    summary: 'Brainstorms avoided situations with 0–100 anxiety ratings (14.4) and automatically ranks them from least feared (bottom rung) to most feared (top rung) on My Fear Ladder (14.5).',
    steps: [
      {
        id: 'focus',
        title: 'Name the Fear or Avoidance Area',
        columnLabel: 'Anxiety Focus',
        instruction: 'Briefly name the anxiety theme or goal you want to overcome (e.g., driving on highways, speaking in meetings, flying, social gatherings).',
        fields: [
          { id: 'fear_topic', type: 'text', label: 'Anxiety / avoidance area I am working on', placeholder: 'e.g., Speaking up in meetings and presentations at work' },
          { id: 'safety_behaviors', type: 'textarea', label: 'Safety behaviors I want to gradually drop (optional, Ch. 14)', placeholder: 'e.g., Reading verbatim from notes, sitting in the back corner, avoiding eye contact…', rows: 2 }
        ]
      },
      {
        id: 'items',
        title: 'Brainstorm & Rate Avoided Situations',
        columnLabel: 'Worksheet 14.4 → Auto-Sorted Ladder 14.5',
        instruction: 'List situations, events, or people you avoid because of anxiety in any order, and rate how anxious each feels (0 = no anxiety, 100 = most anxious ever). Your Fear Ladder automatically arranges them from bottom (lowest) to top (highest)!',
        helpfulHints: [
          'Aim for steps spread across the range (e.g., 20s, 40s, 60s, 80s) so you have manageable starting rungs.',
          'You can break a big jump into smaller intermediate steps (shorter duration, with a friend first, smaller group first).'
        ],
        fields: [
          { id: 'fear_items', type: 'fearItems', label: 'Avoided situations & anxiety ratings (0–100)' }
        ]
      },
      {
        id: 'plan',
        title: 'First Step Practice Plan',
        columnLabel: 'Getting Started',
        instruction: 'Choose a manageable lower rung to practice repeatedly until your anxiety drops noticeably before moving up.',
        fields: [
          { id: 'first_step_plan', type: 'textarea', label: 'Which bottom rung will I practice first, when, and what coping tools will I use?', placeholder: 'e.g., Ask one clarifying question in Tuesday’s small team standup; use slow 4-second breathing beforehand…', rows: 3 }
        ]
      }
    ],
    sampleData: {
      fear_topic: 'Speaking up in work meetings and presentations',
      safety_behaviors: 'Over-rehearsing scripts word for word, staying silent until called on, hiding camera on video calls.',
      fear_items: [
        { id: 'f1', situation: 'Give a 15-minute solo presentation to senior leadership', rating: 90 },
        { id: 'f2', situation: 'Ask one brief question during our 5-person team standup', rating: 25 },
        { id: 'f3', situation: 'Share a 2-minute project update in the department meeting', rating: 60 },
        { id: 'f4', situation: 'Keep my camera on and comment once in a cross-team video call', rating: 40 },
        { id: 'f5', situation: 'Lead a 10-minute discussion with Q&A for my own team', rating: 75 }
      ],
      first_step_plan: 'Start with rung 1 (25/100): write down one short question before Tuesday standup and ask it within the first 10 minutes.'
    }
  },

  // 10. WORKSHEET 15.7 — RESPONSIBILITY PIE FOR GUILT OR SHAME
  {
    id: 'ws-15-7',
    code: 'Worksheet 15.7',
    title: 'Using a Responsibility Pie for Guilt or Shame',
    shortTitle: 'Responsibility Pie',
    chapter: 'Chapter 15',
    pages: 'p. 274',
    category: 'moods',
    featured: true,
    orientation: 'portrait',
    whenToUse: 'Use when guilt or shame tricks you into feeling 100% to blame for a painful outcome. Visually divide responsibility fairly across ALL people and circumstances.',
    summary: 'Lists the distressing event, identifies every contributing person and circumstance (placing yourself LAST), renders a live Responsibility Pie chart, and guides fair reflection & amends.',
    steps: [
      {
        id: 'event',
        title: 'Describe the Event Leading to Guilt or Shame',
        columnLabel: 'Item 1 · Negative Event or Situation',
        instruction: 'State the event or situation clearly and concisely.',
        fields: [
          { id: 'event', type: 'textarea', label: '1. Negative event or situation leading to guilt or shame', placeholder: 'e.g., Our team missed a major client deadline and the client was upset.', rows: 3 },
          { id: 'initial_mood', type: 'textarea', label: 'Initial guilt or shame rating (0–100%)', placeholder: 'e.g., Guilt 85%, Shame 70%', rows: 1 }
        ]
      },
      {
        id: 'factors',
        title: 'Assign Slices of Responsibility',
        columnLabel: 'Items 2 & 3 · Contributing Factors & Pie Chart',
        instruction: 'List ALL other people, circumstances, systems, or unexpected factors FIRST, and place YOURSELF at the very bottom so you rate your own share last (p. 274).',
        helpfulHints: [
          'Include external factors like timing, incomplete information, illness, other people’s choices, weather, workload, or system limits.',
          'Always rate everyone and everything else before assigning the remaining slice to yourself.'
        ],
        fields: [
          { id: 'pie_factors', type: 'pieFactors', label: 'People & circumstances contributing to this outcome (Total = 100%)' }
        ]
      },
      {
        id: 'reflection',
        title: 'Reflect & Plan Constructive Amends',
        columnLabel: 'Item 4 · Perspective & Action',
        instruction: 'Look at your completed Responsibility Pie and answer the textbook’s three reflection questions.',
        fields: [
          { id: 'reflection', type: 'textarea', label: '4. Are you 100% responsible? How does this responsibility pie affect your feelings of guilt and shame? Is there some action you can take to make amends for the part you are responsible for?', placeholder: 'Reflect on what is truly yours to own, how your guilt/shame rating shifts, and any fair repair step…', rows: 5 },
          { id: 'after_mood', type: 'text', label: 'Guilt / shame rating now (0–100%)', placeholder: 'e.g., Guilt 35%, Shame 20%' }
        ]
      }
    ],
    sampleData: {
      event: 'Our team missed a major project launch deadline and the client escalated to leadership.',
      initial_mood: 'Guilt 85%, Shame 70%',
      pie_factors: [
        { id: 'p1', label: 'Client changed requirements twice in the final week', pct: 35, isSelf: false },
        { id: 'p2', label: 'Key vendor delivered integration API 4 days late', pct: 25, isSelf: false },
        { id: 'p3', label: 'Teammate was out sick during testing week', pct: 15, isSelf: false },
        { id: 'p4', label: 'Me (waited two extra days before flagging the schedule risk)', pct: 25, isSelf: true }
      ],
      reflection: 'I am clearly not 100% responsible—several major delays were outside my control. Seeing my 25% share clearly reduces overwhelming shame and points to a constructive step: apologize directly for not flagging the risk earlier and institute a weekly risk check-in.',
      after_mood: 'Guilt 30%, Shame 15%'
    }
  },

  // 11. WORKSHEET 15.4 — WRITING A FORGIVENESS LETTER
  {
    id: 'ws-15-4',
    code: 'Worksheet 15.4',
    title: 'Writing a Forgiveness Letter',
    shortTitle: 'Forgiveness Letter',
    chapter: 'Chapter 15',
    pages: 'p. 265',
    category: 'moods',
    orientation: 'portrait',
    whenToUse: 'Use when lingering anger or resentment toward someone who hurt you is weighing down your own peace of mind. (You do not have to send this letter.)',
    summary: 'Walks through all 8 structured Mind Over Mood forgiveness prompts to release anger without excusing or forgetting the hurt.',
    steps: [
      {
        id: 'hurt',
        title: 'Acknowledge What Happened & Its Impact',
        columnLabel: 'Prompts 1–3 · Naming the Hurt',
        instruction: 'Be honest about what was done and how it has affected your life.',
        fields: [
          { id: 'recipient', type: 'text', label: 'Who is this letter addressed to? (For your own reflection — you never have to send it)', placeholder: 'e.g., Name or relationship' },
          { id: 'q1', type: 'textarea', label: '1. This is what you did to me:', rows: 3 },
          { id: 'q2', type: 'textarea', label: '2. This is the impact it has had in my life:', rows: 3 },
          { id: 'q3', type: 'textarea', label: '3. This is how it continues to affect me:', rows: 3 }
        ]
      },
      {
        id: 'compassion',
        title: 'Explore Understanding & Perspective',
        columnLabel: 'Prompts 4–6 · Broadening Perspective',
        instruction: 'Forgiveness often begins with imagining your own relief and understanding the human context behind the other person’s actions.',
        fields: [
          { id: 'q4', type: 'textarea', label: '4. This is how I imagine my life will be better if I’m able to forgive you:', rows: 3 },
          { id: 'q5', type: 'textarea', label: '5. What life experiences might the other person have had that contributed to how they acted? This is how I can understand what you have done:', rows: 3 },
          { id: 'q6', type: 'textarea', label: '6. Everyone hurts someone else sometimes. This is how I would want to be viewed if I hurt someone:', rows: 3 }
        ]
      },
      {
        id: 'release',
        title: 'Letting Go & Moving Forward',
        columnLabel: 'Prompts 7–8 · Forgiveness & Strengths',
        instruction: 'Forgiveness does not mean approving of, forgetting, or denying the pain—it means choosing to release anger so you can move forward.',
        fields: [
          { id: 'q7', type: 'textarea', label: '7. This is how I can forgive what you have done:', rows: 4 },
          { id: 'q8', type: 'textarea', label: '8. These are the qualities I have that will allow me to move forward:', rows: 3 }
        ]
      }
    ]
  },

  // 12. WORKSHEET 15.9 — FORGIVING MYSELF
  {
    id: 'ws-15-9',
    code: 'Worksheet 15.9',
    title: 'Forgiving Myself',
    shortTitle: 'Forgiving Myself',
    chapter: 'Chapter 15',
    pages: 'p. 278',
    category: 'moods',
    orientation: 'portrait',
    whenToUse: 'Use when a harsh internal critic keeps punishing you for a past mistake and you want to practice viewing yourself with the same compassion you offer others.',
    summary: 'Guides you through all 9 Mind Over Mood self-forgiveness prompts to move from harsh self-condemnation to compassionate accountability.',
    steps: [
      {
        id: 'naming',
        title: 'Acknowledge What Happened',
        columnLabel: 'Prompts 1–4 · Honest Naming',
        instruction: 'Clearly name what you need to forgive yourself for, its impact, and how self-forgiveness would improve your life.',
        fields: [
          { id: 'q1', type: 'textarea', label: '1. This is what I need to forgive myself for:', rows: 3 },
          { id: 'q2', type: 'textarea', label: '2. This is the impact that what I did has had on me and others in my life:', rows: 3 },
          { id: 'q3', type: 'textarea', label: '3. This is how it continues to affect me and others:', rows: 3 },
          { id: 'q4', type: 'textarea', label: '4. This is how I imagine my life will be better if I’m able to forgive myself:', rows: 3 }
        ]
      },
      {
        id: 'understanding',
        title: 'Context, Empathy & Overlooked Strengths',
        columnLabel: 'Prompts 5–7 · Compassionate Context',
        instruction: 'Step outside harsh self-criticism and look at your humanity with the same fairness you would give a friend.',
        fields: [
          { id: 'q5', type: 'textarea', label: '5. Forgiveness often begins with understanding. What life experiences have I had that might have contributed to what I did?', rows: 3 },
          { id: 'q6', type: 'textarea', label: '6. How would I think about someone else who did this?', rows: 3 },
          { id: 'q7', type: 'textarea', label: '7. What positive aspects of myself and my life do I tend to ignore when I’m feeling guilt or shame?', rows: 3 }
        ]
      },
      {
        id: 'compassionate_voice',
        title: 'Compassionate Self-Forgiveness',
        columnLabel: 'Prompts 8–9 · Moving Forward',
        instruction: 'Self-forgiveness does not condone or deny pain—it lets you release lingering shame and move forward wiser.',
        fields: [
          { id: 'q8', type: 'textarea', label: '8. Write with a kind, compassionate voice about how I can forgive myself for what I have done:', rows: 4 },
          { id: 'q9', type: 'textarea', label: '9. These are the qualities that I have that will allow me to move forward:', rows: 3 }
        ]
      }
    ]
  },

  // 13. WORKSHEET 16.2 — MY PLAN TO REDUCE RELAPSE RISK
  {
    id: 'ws-16-2',
    code: 'Worksheets 16.1–16.2',
    title: 'My Plan to Reduce Relapse Risk',
    shortTitle: 'Relapse Prevention Plan',
    chapter: 'Chapter 16',
    pages: 'pp. 282–288',
    category: 'moods',
    orientation: 'portrait',
    whenToUse: 'Use to maintain your progress by identifying high-risk situations, spotting early warning signs, setting a mood warning score, and selecting your go-to CBT skills.',
    summary: 'Combines high-risk triggers, early warning signs, warning score threshold, and a tailored Action Plan built from the Worksheet 16.1 Skills Checklist.',
    steps: [
      {
        id: 'triggers',
        title: 'High-Risk Situations & Early Warning Signs',
        columnLabel: 'Items 1 & 2 · Triggers & Early Signs',
        instruction: 'Notice which situations tend to pull old moods back and what early physical, behavioral, or thought signs alert you first.',
        fields: [
          { id: 'high_risk', type: 'textarea', label: '1. My high-risk situations (stressors, anniversaries, isolation, poor sleep, conflict, etc.):', rows: 4 },
          { id: 'warning_signs', type: 'textarea', label: '2. My early warning signs (changes in sleep, mood, withdrawal, self-critical thoughts, skipping routines):', rows: 4 },
          { id: 'warning_score', type: 'text', label: 'Regular mood check-in schedule & warning score (e.g., Depression Inventory >= 18 or Anxiety >= 22)', placeholder: 'e.g., Monthly check-in; take immediate action if Depression score reaches 15+' }
        ]
      },
      {
        id: 'plan',
        title: 'My Relapse Action Plan & Go-To Skills',
        columnLabel: 'Item 3 · Plan of Action (from Worksheet 16.1)',
        instruction: 'Check the Mind Over Mood skills that help you most (Worksheet 16.1) and write your concrete plan for when warning signs appear.',
        fields: [
          { id: 'selected_skills', type: 'skillsPicker', label: 'Select your most helpful Mind Over Mood skills (Worksheet 16.1)' },
          { id: 'action_plan', type: 'textarea', label: '3. My specific plan of action when early warning signs show up (including people to reach out to):', rows: 5 }
        ]
      }
    ]
  },

  // 14. WORKSHEET 13.1 — MIND OVER MOOD DEPRESSION INVENTORY
  {
    id: 'ws-13-1',
    code: 'Worksheet 13.1',
    title: 'Mind Over Mood Depression Inventory',
    shortTitle: 'Depression Inventory',
    chapter: 'Chapter 13',
    pages: 'pp. 190–193',
    category: 'inventories',
    orientation: 'portrait',
    whenToUse: 'Complete weekly or twice a month to measure changes in depressive symptoms over time (0–57 scale). Note: This inventory tracks symptoms and is not a clinical diagnosis.',
    summary: 'All 19 exact Mind Over Mood Depression Inventory symptom items scored 0–3 with automatic total score and safety guidance.',
    steps: [
      {
        id: 'rate_items',
        title: 'Rate Your Symptoms Over the Last Week',
        columnLabel: '19-Item Symptom Scale (0–3)',
        instruction: 'Select the number that best describes how much you have experienced each symptom over the last week: 0 = Not at all, 1 = Sometimes, 2 = Frequently, 3 = Most of the time.',
        fields: [
          {
            id: 'scores',
            type: 'inventory',
            inventoryType: 'depression',
            items: DEPRESSION_INVENTORY_ITEMS,
            maxScore: 57,
            safetyIndices: [9, 10, 11] // 0-based indices for items 10, 11, 12
          },
          { id: 'notes', type: 'textarea', label: 'Context or reflections for this week’s check-in (optional)', placeholder: 'Note life events, skills practiced, or what seemed to help or hurt your mood this week…', rows: 3 }
        ]
      }
    ]
  },

  // 15. WORKSHEET 14.1 — MIND OVER MOOD ANXIETY INVENTORY
  {
    id: 'ws-14-1',
    code: 'Worksheet 14.1',
    title: 'Mind Over Mood Anxiety Inventory',
    shortTitle: 'Anxiety Inventory',
    chapter: 'Chapter 14',
    pages: 'pp. 220–222',
    category: 'inventories',
    orientation: 'portrait',
    whenToUse: 'Complete weekly while practicing anxiety skills to observe which physical, emotional, and cognitive anxiety symptoms are improving (0–72 scale).',
    summary: 'All 24 exact Mind Over Mood Anxiety Inventory symptom items scored 0–3 with automatic total score.',
    steps: [
      {
        id: 'rate_items',
        title: 'Rate Your Anxiety Symptoms Over the Past Week',
        columnLabel: '24-Item Symptom Scale (0–3)',
        instruction: 'Select the number that best describes how much you have experienced each symptom over the past week: 0 = Not at all, 1 = Sometimes, 2 = Frequently, 3 = Most of the time.',
        fields: [
          {
            id: 'scores',
            type: 'inventory',
            inventoryType: 'anxiety',
            items: ANXIETY_INVENTORY_ITEMS,
            maxScore: 72
          },
          { id: 'notes', type: 'textarea', label: 'Situations where anxiety appeared most this week (optional)', placeholder: 'I felt anxious when…', rows: 3 }
        ]
      }
    ]
  }
];

export function getWorksheetById(id) {
  return WORKSHEETS.find((w) => w.id === id) || WORKSHEETS[0];
}

export function createEmptyData(worksheet) {
  const data = {};
  for (const step of worksheet.steps) {
    for (const f of step.fields) {
      switch (f.type) {
        case 'moods':
          data[f.id] = [];
          break;
        case 'thoughtList':
          data[f.id] = [];
          break;
        case 'promptedList':
          data[f.id] = [];
          break;
        case 'balancedList':
          data[f.id] = [];
          break;
        case 'moodRerate':
          data[f.id] = [];
          break;
        case 'actionRows':
          data[f.id] = [createEmptyRow(f.columns)];
          break;
        case 'twoByTwo':
          data[f.id] = { adv_reach: '', disadv_reach: '', adv_not: '', disadv_not: '' };
          break;
        case 'ifThen':
          data[f.id] = { if_part: '', then_part: '', if_not_part: '', then_not_part: '', tested_statement: '' };
          break;
        case 'downwardChain':
          data[f.id] = {
            target: 'self',
            situation: '',
            initial_thought: '',
            chain: ['', '', '']
          };
          break;
        case 'fearItems':
          data[f.id] = [];
          break;
        case 'pieFactors':
          data[f.id] = [
            { id: 'pf-other-1', label: '', pct: 0, isSelf: false },
            { id: 'pf-self', label: 'Me (my own share of responsibility)', pct: 0, isSelf: true }
          ];
          break;
        case 'skillsPicker':
          data[f.id] = [];
          break;
        case 'inventory':
          data[f.id] = {};
          break;
        default:
          data[f.id] = '';
      }
    }
  }
  return data;
}

export function createEmptyRow(columns) {
  const row = { id: 'row-' + Math.random().toString(36).slice(2, 9) };
  for (const c of columns) row[c.key] = '';
  return row;
}
