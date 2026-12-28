// Converts any Mind Over Mood worksheet + user answers into a semantic Document AST
// consumed identically by both docxExporter.js and pdfExporter.js.

import { DEPRESSION_INVENTORY_ITEMS, ANXIETY_INVENTORY_ITEMS } from '../data/worksheets.js';

export const PIE_PALETTE = [
  '#2D6A5B', // Sage teal
  '#4A6FA5', // Slate blue
  '#C48B28', // Ochre gold
  '#7A5C87', // Muted plum
  '#5A8F7B', // Moss green
  '#3D7B80', // Deep seafoam
  '#8C6D46', // Warm bronze
  '#6E7D8B'  // Cool stone
];

function clean(str) {
  return (str || '').toString().trim();
}

function formatDateDisplay(isoOrStr) {
  if (!isoOrStr) {
    return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return String(isoOrStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function composeSituationColumn(data) {
  const lines = [];
  if (clean(data.sit_when)) lines.push(`When: ${clean(data.sit_when)}`);
  if (clean(data.sit_where)) lines.push(`Where: ${clean(data.sit_where)}`);
  if (clean(data.sit_who)) lines.push(`Who: ${clean(data.sit_who)}`);
  if (clean(data.sit_what)) lines.push(`What: ${clean(data.sit_what)}`);
  return lines.length ? lines : ['(Not filled in yet)'];
}

export function buildDocumentModel(worksheet, data, meta = {}) {
  const dateStr = formatDateDisplay(meta.date || meta.updatedAt);
  const sessionTitle = clean(meta.title) || worksheet.title;

  const doc = {
    code: worksheet.code,
    title: worksheet.title,
    sessionTitle,
    chapterRef: `${worksheet.chapter} (${worksheet.pages})`,
    date: dateStr,
    orientation: worksheet.orientation || 'portrait',
    attribution: 'Adapted from Mind Over Mood, Second Edition (Greenberger & Padesky, 2016) — Personal Use',
    blocks: []
  };

  switch (worksheet.id) {
    case 'ws-9-2':
      buildThoughtRecordDoc(doc, data);
      break;
    case 'ws-2-1':
      buildFivePartDoc(doc, data);
      break;
    case 'ws-10-2':
      buildActionPlanDoc(doc, data);
      break;
    case 'ws-10-3':
      buildAcceptanceDoc(doc, data);
      break;
    case 'ws-5-2':
      buildGoalsMatrixDoc(doc, data);
      break;
    case 'ws-11-2':
      buildAssumptionExperimentDoc(doc, data);
      break;
    case 'ws-12-2':
      buildDownwardArrowDoc(doc, data);
      break;
    case 'ws-12-9':
      buildStrengthenCoreBeliefDoc(doc, data);
      break;
    case 'ws-14-4':
      buildFearLadderDoc(doc, data);
      break;
    case 'ws-15-7':
      buildResponsibilityPieDoc(doc, data);
      break;
    case 'ws-15-4':
      buildForgivenessOtherDoc(doc, data);
      break;
    case 'ws-15-9':
      buildForgivenessSelfDoc(doc, data);
      break;
    case 'ws-16-2':
      buildRelapsePlanDoc(doc, data);
      break;
    case 'ws-13-1':
      buildInventoryDoc(doc, data, DEPRESSION_INVENTORY_ITEMS, 57, [9, 10, 11], 'Depression');
      break;
    case 'ws-14-1':
      buildInventoryDoc(doc, data, ANXIETY_INVENTORY_ITEMS, 72, [], 'Anxiety');
      break;
    default:
      doc.blocks.push({ type: 'sections', items: [{ label: 'Notes', body: JSON.stringify(data, null, 2) }] });
  }

  return doc;
}

function buildThoughtRecordDoc(doc, data) {
  const sitLines = composeSituationColumn(data);
  const moods = Array.isArray(data.moods) ? data.moods : [];
  const moodLines = moods.length
    ? moods.map((m) => `${m.name || 'Mood'}: ${m.rating}%${m.focus ? ' ★ (Examined)' : ''}`)
    : ['(No moods entered)'];

  const thoughts = Array.isArray(data.thoughts) ? data.thoughts : [];
  const hotThought = thoughts.find((t) => t.hot);
  const thoughtLines = thoughts.length
    ? thoughts.map((t) => (t.hot ? `[HOT THOUGHT] ${t.text}` : `• ${t.text}`))
    : ['(No automatic thoughts entered)'];

  const evFor = Array.isArray(data.evidence_for) ? data.evidence_for.filter((x) => clean(x.text)) : [];
  const evForLines = evFor.length ? evFor.map((e) => `• ${clean(e.text)}`) : ['(None entered)'];

  const evAgainst = Array.isArray(data.evidence_against) ? data.evidence_against.filter((x) => clean(x.text)) : [];
  const evAgainstLines = evAgainst.length ? evAgainst.map((e) => `• ${clean(e.text)}`) : ['(None entered)'];

  const balanced = Array.isArray(data.balanced_thoughts) ? data.balanced_thoughts.filter((x) => clean(x.text)) : [];
  const balancedLines = balanced.length
    ? balanced.map((b) => `• ${clean(b.text)} (Belief: ${b.belief ?? 50}%)`)
    : ['(None entered)'];

  const moodsAfter = Array.isArray(data.moods_after) ? data.moods_after : [];
  const afterLines = moodsAfter.length
    ? moodsAfter.map((m) => {
        if (m.isNew) return `${m.name}: ${m.rating}% (New)`;
        const orig = typeof m.originalRating === 'number' ? m.originalRating : null;
        const delta = orig !== null ? m.rating - orig : null;
        const deltaTxt = delta !== null ? ` (${delta > 0 ? '+' : ''}${delta}%)` : '';
        return `${m.name}: ${m.rating}%${deltaTxt}`;
      })
    : ['(Not re-rated yet)'];

  if (hotThought && clean(hotThought.text)) {
    doc.blocks.push({
      type: 'callout',
      tone: 'warm',
      title: 'Identified Hot Thought',
      body: `"${clean(hotThought.text)}"`
    });
  }

  doc.blocks.push({
    type: 'table',
    headers: [
      '1. Situation',
      '2. Moods',
      '3. Automatic Thoughts',
      '4. Evidence Supporting Hot Thought',
      '5. Evidence Not Supporting Hot Thought',
      '6. Alternative / Balanced Thoughts',
      '7. Rate Moods Now'
    ],
    colWidths: [14, 10, 16, 15, 17, 18, 10], // sum = 100
    rows: [
      [
        sitLines,
        moodLines,
        thoughtLines,
        evForLines,
        evAgainstLines,
        balancedLines,
        afterLines
      ]
    ]
  });

  // Add Mood Shift summary if moods were re-rated
  const shifts = moods.map((m) => {
    const match = moodsAfter.find((a) => a.id === m.id || a.name.toLowerCase() === m.name.toLowerCase());
    return {
      name: m.name,
      before: m.rating,
      after: match ? match.rating : m.rating
    };
  });
  if (shifts.length && moodsAfter.length) {
    doc.blocks.push({
      type: 'moodShift',
      title: 'Mood Intensity Shift (Before vs. After Balanced Thinking)',
      items: shifts
    });
  }
}

function buildFivePartDoc(doc, data) {
  const moods = Array.isArray(data.moods) ? data.moods : [];
  const moodsText = moods.length
    ? moods.map((m) => `${m.name}: ${m.rating}%${m.focus ? ' (Primary)' : ''}`).join('  |  ')
    : '(Not filled in)';

  doc.blocks.push({
    type: 'callout',
    tone: 'sage',
    title: 'Five-Part CBT Model Overview',
    body: 'Environment, Thoughts, Moods, Behaviors, and Physical Reactions continuously interact. A small positive shift in any one area can improve the other four.'
  });

  doc.blocks.push({
    type: 'sections',
    items: [
      { label: '1. Environment / Life Changes / Situations', body: clean(data.environment) || '(Not filled in)' },
      { label: '2. Physical Reactions', body: clean(data.physical) || '(Not filled in)' },
      { label: '3. Moods', body: moodsText },
      { label: '4. Behaviors (Actions & Avoidance)', body: clean(data.behaviors) || '(Not filled in)' },
      { label: '5. Thoughts (Automatic Thoughts, Images & Beliefs)', body: clean(data.thoughts) || '(Not filled in)' }
    ]
  });

  if (clean(data.small_change)) {
    doc.blocks.push({
      type: 'callout',
      tone: 'moss',
      title: 'First Small Positive Change',
      body: clean(data.small_change)
    });
  }
}

function buildActionPlanDoc(doc, data) {
  doc.blocks.push({
    type: 'callout',
    tone: 'sage',
    title: 'Goal',
    body: clean(data.goal) || '(No goal specified)'
  });

  if (clean(data.context)) {
    doc.blocks.push({
      type: 'sections',
      items: [{ label: 'Situation / Problem Context', body: clean(data.context) }]
    });
  }

  const rows = Array.isArray(data.rows) && data.rows.length
    ? data.rows.map((r) => [
        [clean(r.action) || '—'],
        [clean(r.time) || '—'],
        [clean(r.problems) || '—'],
        [clean(r.strategies) || '—'],
        [clean(r.progress) || '—']
      ])
    : [[['(No steps added yet)'], ['—'], ['—'], ['—'], ['—']]];

  doc.blocks.push({
    type: 'table',
    headers: ['Actions to Take', 'Time to Begin', 'Possible Problems', 'Strategies to Overcome Problems', 'Progress'],
    colWidths: [24, 14, 20, 24, 18],
    rows
  });
}

function buildAcceptanceDoc(doc, data) {
  doc.blocks.push({
    type: 'sections',
    items: [
      { label: 'Situation (External Situation or Recurring Internal Experience)', body: clean(data.situation) || '(Not filled in)' },
      { label: 'Thoughts', body: clean(data.thoughts) || '(Not filled in)' },
      { label: 'Moods', body: clean(data.moods) || '(Not filled in)' }
    ]
  });

  doc.blocks.push({
    type: 'sections',
    heading: 'Three Paths to Acceptance',
    items: [
      { label: 'Path 1: Mindful, Nonjudgmental Observation', body: clean(data.path1_notes) || '(Not explored for this situation)' },
      { label: 'Path 2: Seeing the Bigger Picture & Benefits of Acceptance', body: clean(data.path2_benefits) || '(Not explored for this situation)' },
      {
        label: 'Path 3: Moving Toward Deeper Values & Goals',
        body: [
          clean(data.path3_value) ? `Important Value or Goal: ${clean(data.path3_value)}` : '',
          clean(data.path3_skills) ? `Mind Over Mood Skills to Support Me: ${clean(data.path3_skills)}` : '',
          clean(data.path3_move) ? `Value-Aligned Step While Accepting Distress: ${clean(data.path3_move)}` : ''
        ].filter(Boolean).join('\n\n') || '(Not explored for this situation)'
      }
    ]
  });

  if (clean(data.learned)) {
    doc.blocks.push({
      type: 'callout',
      tone: 'moss',
      title: 'What I Learned from This Acceptance Exercise',
      body: clean(data.learned)
    });
  }
}

function buildGoalsMatrixDoc(doc, data) {
  doc.blocks.push({
    type: 'callout',
    tone: 'sage',
    title: 'My Goal (Worksheet 5.1)',
    body: clean(data.goal) || '(No goal specified)'
  });

  const m = data.matrix || {};
  doc.blocks.push({
    type: 'table',
    headers: ['', 'Reaching This Goal', 'Not Reaching This Goal'],
    colWidths: [18, 41, 41],
    rows: [
      [['Advantages'], [clean(m.adv_reach) || '(None listed)'], [clean(m.adv_not) || '(None listed)']],
      [['Disadvantages'], [clean(m.disadv_reach) || '(None listed)'], [clean(m.disadv_not) || '(None listed)']]
    ]
  });

  doc.blocks.push({
    type: 'sections',
    items: [
      { label: 'What Will Help Me Reach My Goal? (Worksheet 5.3 — Qualities, Strengths & Support)', body: clean(data.resources) || '(Not filled in)' },
      { label: 'Signs of Improvement (Worksheet 5.4)', body: clean(data.signs) || '(Not filled in)' }
    ]
  });
}

function buildAssumptionExperimentDoc(doc, data) {
  const it = data.if_then || {};
  const primary = clean(it.tested_statement) ||
    (clean(it.if_part) || clean(it.then_part)
      ? `If I ${clean(it.if_part) || '…'}, then ${clean(it.then_part) || '…'}.`
      : '(No underlying assumption entered)');
  const inverse = (clean(it.if_not_part) || clean(it.then_not_part))
    ? `\nIf I don’t ${clean(it.if_not_part) || '…'}, then ${clean(it.then_not_part) || '…'}.`
    : '';

  doc.blocks.push({
    type: 'callout',
    tone: 'warm',
    title: 'Underlying Assumption Tested',
    body: primary + inverse
  });

  const exps = Array.isArray(data.experiments) && data.experiments.length
    ? data.experiments.map((r) => [
        [clean(r.experiment) || '—'],
        [clean(r.predictions) || '—'],
        [clean(r.problems) || '—'],
        [clean(r.strategies) || '—'],
        [clean(r.outcome) || '—'],
        [clean(r.learned) || '—']
      ])
    : [[['(No experiments entered)'], ['—'], ['—'], ['—'], ['—'], ['—']]];

  doc.blocks.push({
    type: 'table',
    headers: ['Experiment', 'Predictions', 'Possible Problems', 'Strategies to Overcome Problems', 'Outcome of Experiment', 'What Have I Learned?'],
    colWidths: [17, 16, 15, 16, 18, 18],
    rows: exps
  });

  doc.blocks.push({
    type: 'callout',
    tone: 'moss',
    title: 'Alternative Assumption That Fits with the Outcomes of My Experiments',
    body: clean(data.alternative_assumption) || '(To be completed after experiments)'
  });
}

function buildDownwardArrowDoc(doc, data) {
  const dw = data.downward || { target: 'self', situation: '', initial_thought: '', chain: [] };
  const targetMap = {
    self: { code: 'Worksheet 12.2', label: 'me (Core Beliefs about Self)', q: 'If this is true, what does this say or mean about me?' },
    others: { code: 'Worksheet 12.3', label: 'other people (Core Beliefs about Other People)', q: 'If this is true, what does this say or mean about other people?' },
    world: { code: 'Worksheet 12.4', label: 'the world / my life (Core Beliefs about the World)', q: 'If this is true, what does this say or mean about the world (or my life)?' }
  };
  const tInfo = targetMap[dw.target] || targetMap.self;
  doc.code = `${tInfo.code} & 12.5`;

  doc.blocks.push({
    type: 'sections',
    items: [
      { label: 'Situation (Connected to a Strong Mood)', body: clean(dw.situation) || '(Not filled in)' },
      { label: 'Initial Automatic Thought', body: clean(dw.initial_thought) || '(Not filled in)' }
    ]
  });

  const chainSteps = (dw.chain || []).map((val) => clean(val)).filter(Boolean);
  doc.blocks.push({
    type: 'arrowChain',
    question: tInfo.q,
    steps: chainSteps.length ? chainSteps : ['(No downward arrow steps entered yet)']
  });

  doc.blocks.push({
    type: 'table',
    headers: ['Negative Core Belief Uncovered', 'New Core Belief (Worksheet 12.5)'],
    colWidths: [50, 50],
    rows: [[
      [clean(data.negative_core_belief) || '(Not identified yet)'],
      [clean(data.new_core_belief) || '(Not written yet)']
    ]]
  });

  if (clean(data.initial_evidence)) {
    doc.blocks.push({
      type: 'sections',
      items: [{ label: 'Early Evidence Supporting My New Core Belief (Worksheet 12.6)', body: clean(data.initial_evidence) }]
    });
  }
}

function buildStrengthenCoreBeliefDoc(doc, data) {
  doc.blocks.push({
    type: 'callout',
    tone: 'sage',
    title: 'Core Belief(s) I Want to Strengthen',
    body: clean(data.core_belief) || '(Not filled in)'
  });

  doc.blocks.push({
    type: 'sections',
    items: [
      { label: 'New Behaviors That Fit My New Core Belief', body: clean(data.new_behaviors) || '(Not filled in)' }
    ]
  });

  doc.blocks.push({
    type: 'table',
    headers: ['My Old Core Belief Prediction', 'My New Core Belief Prediction'],
    colWidths: [50, 50],
    rows: [[
      [clean(data.old_prediction) || '(Not filled in)'],
      [clean(data.new_prediction) || '(Not filled in)']
    ]]
  });

  doc.blocks.push({
    type: 'sections',
    items: [
      { label: 'Results of My Experiments with Strangers', body: clean(data.results_strangers) || '(Not recorded yet)' },
      { label: 'Results of My Experiments with People I Know', body: clean(data.results_known) || '(Not recorded yet)' },
      { label: 'What I Learned (Do the results support my new core beliefs even partially?)', body: clean(data.what_learned) || '(Not recorded yet)' },
      { label: 'Future Experiments I Want to Do', body: clean(data.future_experiments) || '(Not recorded yet)' }
    ]
  });
}

function buildFearLadderDoc(doc, data) {
  doc.blocks.push({
    type: 'callout',
    tone: 'sage',
    title: 'Anxiety / Avoidance Focus',
    body: clean(data.fear_topic) || '(Not specified)'
  });

  if (clean(data.safety_behaviors)) {
    doc.blocks.push({
      type: 'sections',
      items: [{ label: 'Safety Behaviors to Gradually Drop', body: clean(data.safety_behaviors) }]
    });
  }

  const items = Array.isArray(data.fear_items) ? data.fear_items.filter((x) => clean(x.situation)) : [];
  // Worksheet 14.5 orders highest anxiety at TOP step, lowest anxiety at BOTTOM step
  const sortedDesc = [...items].sort((a, b) => (b.rating || 0) - (a.rating || 0));

  doc.blocks.push({
    type: 'ladder',
    title: 'Worksheet 14.5 — My Fear Ladder (Highest Fear at Top → Lowest Fear at Bottom)',
    items: sortedDesc.length
      ? sortedDesc.map((it, idx) => ({
          stepNumber: sortedDesc.length - idx,
          situation: clean(it.situation),
          rating: Number(it.rating) || 0
        }))
      : [{ stepNumber: 1, situation: '(No avoided situations entered yet)', rating: 0 }]
  });

  if (clean(data.first_step_plan)) {
    doc.blocks.push({
      type: 'callout',
      tone: 'moss',
      title: 'Starting Practice Plan',
      body: clean(data.first_step_plan)
    });
  }
}

function buildResponsibilityPieDoc(doc, data) {
  doc.blocks.push({
    type: 'sections',
    items: [
      { label: '1. Negative Event or Situation Leading to Guilt or Shame', body: clean(data.event) || '(Not filled in)' },
      ...(clean(data.initial_mood) ? [{ label: 'Initial Guilt / Shame Rating', body: clean(data.initial_mood) }] : [])
    ]
  });

  const factors = Array.isArray(data.pie_factors)
    ? data.pie_factors.filter((f) => clean(f.label) || (Number(f.pct) || 0) > 0)
    : [];

  const slices = factors.map((f, i) => ({
    label: clean(f.label) || (f.isSelf ? 'Me' : `Factor ${i + 1}`),
    pct: Number(f.pct) || 0,
    isSelf: !!f.isSelf,
    color: f.isSelf ? '#B85D3B' : PIE_PALETTE[i % PIE_PALETTE.length]
  }));

  doc.blocks.push({
    type: 'pie',
    title: '2 & 3. People and Circumstances Contributing to This Outcome (Responsibility Pie)',
    slices
  });

  doc.blocks.push({
    type: 'sections',
    items: [
      { label: '4. Reflection: Are you 100% responsible? How does this affect guilt/shame? What amends can you make?', body: clean(data.reflection) || '(Not filled in)' },
      ...(clean(data.after_mood) ? [{ label: 'Guilt / Shame Rating Now', body: clean(data.after_mood) }] : [])
    ]
  });
}

function buildForgivenessOtherDoc(doc, data) {
  if (clean(data.recipient)) {
    doc.blocks.push({ type: 'callout', tone: 'sage', title: 'Personal Forgiveness Reflection Addressed To', body: clean(data.recipient) });
  }
  doc.blocks.push({
    type: 'sections',
    items: [
      { label: '1. This is what you did to me:', body: clean(data.q1) || '(Not filled in)' },
      { label: '2. This is the impact it has had in my life:', body: clean(data.q2) || '(Not filled in)' },
      { label: '3. This is how it continues to affect me:', body: clean(data.q3) || '(Not filled in)' },
      { label: '4. This is how I imagine my life will be better if I’m able to forgive you:', body: clean(data.q4) || '(Not filled in)' },
      { label: '5. This is how I can understand what you have done:', body: clean(data.q5) || '(Not filled in)' },
      { label: '6. This is how I would want to be viewed if I hurt someone:', body: clean(data.q6) || '(Not filled in)' },
      { label: '7. This is how I can forgive what you have done:', body: clean(data.q7) || '(Not filled in)' },
      { label: '8. These are the qualities I have that will allow me to move forward:', body: clean(data.q8) || '(Not filled in)' }
    ]
  });
}

function buildForgivenessSelfDoc(doc, data) {
  doc.blocks.push({
    type: 'sections',
    items: [
      { label: '1. This is what I need to forgive myself for:', body: clean(data.q1) || '(Not filled in)' },
      { label: '2. This is the impact that what I did has had on me and others in my life:', body: clean(data.q2) || '(Not filled in)' },
      { label: '3. This is how it continues to affect me and others:', body: clean(data.q3) || '(Not filled in)' },
      { label: '4. This is how I imagine my life will be better if I’m able to forgive myself:', body: clean(data.q4) || '(Not filled in)' },
      { label: '5. Life experiences that might have contributed to what I did:', body: clean(data.q5) || '(Not filled in)' },
      { label: '6. How I would think about someone else who did this:', body: clean(data.q6) || '(Not filled in)' },
      { label: '7. Positive aspects of myself and my life I tend to ignore when feeling guilt or shame:', body: clean(data.q7) || '(Not filled in)' },
      { label: '8. Compassionate voice — how I can forgive myself for what I have done:', body: clean(data.q8) || '(Not filled in)' },
      { label: '9. Qualities I have that will allow me to move forward:', body: clean(data.q9) || '(Not filled in)' }
    ]
  });
}

function buildRelapsePlanDoc(doc, data) {
  const skills = Array.isArray(data.selected_skills) ? data.selected_skills : [];
  doc.blocks.push({
    type: 'sections',
    items: [
      { label: '1. My High-Risk Situations', body: clean(data.high_risk) || '(Not filled in)' },
      { label: '2. My Early Warning Signs', body: clean(data.warning_signs) || '(Not filled in)' }
    ]
  });
  if (clean(data.warning_score)) {
    doc.blocks.push({
      type: 'callout',
      tone: 'warm',
      title: 'Regular Mood Check-In & Warning Score',
      body: clean(data.warning_score)
    });
  }
  if (skills.length) {
    doc.blocks.push({
      type: 'sections',
      items: [{ label: 'My Most Helpful Mind Over Mood Skills (Worksheet 16.1)', body: skills.map((s) => `• ${s}`).join('\n') }]
    });
  }
  doc.blocks.push({
    type: 'sections',
    items: [{ label: '3. My Plan of Action', body: clean(data.action_plan) || '(Not filled in)' }]
  });
}

function buildInventoryDoc(doc, data, items, maxScore, safetyIndices, labelName) {
  const scores = data.scores || {};
  let total = 0;
  let answered = 0;
  let safetyFlag = false;

  const rows = items.map((text, idx) => {
    const val = scores[idx];
    const hasVal = val !== undefined && val !== null && val !== '';
    const num = hasVal ? Number(val) : null;
    if (num !== null) {
      total += num;
      answered += 1;
      if (safetyIndices.includes(idx) && num > 0) safetyFlag = true;
    }
    return { index: idx + 1, text, score: num };
  });

  doc.blocks.push({
    type: 'callout',
    tone: 'sage',
    title: `${labelName} Inventory Summary Score`,
    body: `Total Score: ${total} / ${maxScore}   (${answered} of ${items.length} items rated)  •  Scale: 0 = Not at all, 1 = Sometimes, 2 = Frequently, 3 = Most of the time.\nNote: Inventory scores help track symptom patterns over time and are not a clinical diagnosis.`
  });

  if (safetyFlag) {
    doc.blocks.push({
      type: 'callout',
      tone: 'warm',
      title: 'Important Support Reminder (Items 10–12)',
      body: 'You indicated thoughts of death or suicide over the past week. Please consider sharing this worksheet with a healthcare or mental health professional, or reaching out immediately to crisis support (e.g., call or text 988 in the US/Canada, or your local emergency line).'
    });
  }

  doc.blocks.push({
    type: 'scaleTable',
    items: rows,
    total,
    maxScore
  });

  if (clean(data.notes)) {
    doc.blocks.push({
      type: 'sections',
      items: [{ label: 'Weekly Notes & Context', body: clean(data.notes) }]
    });
  }
}
