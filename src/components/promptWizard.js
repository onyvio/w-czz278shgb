// Step-by-step guided situation prompt wizard for Mind Over Mood worksheets.
// Dynamically tailors follow-up questions (e.g., mood-specific automatic thought prompts,
// page 75 counter-evidence prompt cards, page 100 "AND" balanced thought composer,
// auto-synced mood re-rating, auto-sorted Fear Ladder, live Responsibility Pie).

import {
  COMMON_MOODS,
  MOOD_SPECIFIC_THOUGHT_PROMPTS,
  MOM_SKILLS_CHECKLIST,
  createEmptyRow
} from '../data/worksheets.js';
import { PIE_PALETTE } from '../exporters/documentModel.js';
import { escHtml } from './worksheetPreview.js';
import { autoResizeTextarea } from '../utils/iosPlatform.js';

function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function renderQuickPctRow(kind, fieldId, idx, curVal, isPct = true) {
  const val = Number(curVal ?? 50);
  const unit = isPct ? '%' : '';
  return `
    <div class="quick-pct-row" aria-label="Quick intensity presets">
      <button type="button" class="pct-nudge-btn" data-action="nudge-slider" data-kind="${kind}" data-field="${fieldId}" data-idx="${idx}" data-delta="-5" aria-label="Decrease by 5">−5</button>
      ${[0, 25, 50, 75, 100].map((v) => `
        <button type="button" class="pct-preset-btn ${val === v ? 'active' : ''}" data-action="set-slider-preset" data-kind="${kind}" data-field="${fieldId}" data-idx="${idx}" data-val="${v}">${v}${unit}</button>
      `).join('')}
      <button type="button" class="pct-nudge-btn" data-action="nudge-slider" data-kind="${kind}" data-field="${fieldId}" data-idx="${idx}" data-delta="5" aria-label="Increase by 5">+5</button>
    </div>
  `;
}

export function isStepCompleted(step, data) {
  if (!step || !data) return false;
  return step.fields.some((f) => {
    const v = data[f.id];
    if (typeof v === 'string') return v.trim().length > 0;
    if (Array.isArray(v)) {
      if (f.type === 'actionRows') {
        return v.some((row) => Object.entries(row).some(([k, val]) => k !== 'id' && String(val || '').trim().length > 0));
      }
      if (f.type === 'pieFactors') {
        return v.some((pf) => (Number(pf.pct) || 0) > 0);
      }
      return v.length > 0;
    }
    if (v && typeof v === 'object') {
      if (f.type === 'inventory') return Object.keys(v).length > 0;
      if (f.type === 'downwardChain') {
        return Boolean((v.situation || '').trim() || (v.initial_thought || '').trim() || (v.chain || []).some((c) => (c || '').trim()));
      }
      return Object.values(v).some((x) => typeof x === 'string' && x.trim().length > 0);
    }
    return false;
  });
}

// Compute which mood-specific automatic thought prompts apply based on Column 2 moods
function getRelevantMoodPrompts(moods = []) {
  const groups = new Set();
  for (const m of moods) {
    if (m.group) groups.add(m.group);
    const n = (m.name || '').toLowerCase();
    if (/sad|depress|hopeless|empty|lonely|hurt|down|worthless/.test(n)) groups.add('depression');
    if (/anx|nervous|scared|fear|worr|panic|overwhelm|tense|dread/.test(n)) groups.add('anxiety');
    if (/ang|frustrat|irritat|mad|furious|resent|annoy/.test(n)) groups.add('anger');
    if (/guilt|remorse|regret/.test(n)) groups.add('guilt');
    if (/shame|embarrass|humiliat|inadequat/.test(n)) groups.add('shame');
  }
  const result = [
    { tag: 'General', prompts: MOOD_SPECIFIC_THOUGHT_PROMPTS.general }
  ];
  const order = [
    ['depression', 'Depression / Sadness'],
    ['anxiety', 'Anxiety / Fear'],
    ['anger', 'Anger / Frustration'],
    ['guilt', 'Guilt'],
    ['shame', 'Shame / Embarrassment']
  ];
  let matchedAny = false;
  for (const [key, label] of order) {
    if (groups.has(key)) {
      result.push({ tag: label, prompts: MOOD_SPECIFIC_THOUGHT_PROMPTS[key] });
      matchedAny = true;
    }
  }
  if (!matchedAny) {
    // Show all textbook prompts when user hasn't picked a mood yet
    result.push({ tag: 'Depression', prompts: MOOD_SPECIFIC_THOUGHT_PROMPTS.depression });
    result.push({ tag: 'Anxiety', prompts: MOOD_SPECIFIC_THOUGHT_PROMPTS.anxiety });
    result.push({ tag: 'Anger', prompts: MOOD_SPECIFIC_THOUGHT_PROMPTS.anger });
    result.push({ tag: 'Guilt / Shame', prompts: MOOD_SPECIFIC_THOUGHT_PROMPTS.guilt });
  }
  return result;
}

export function renderPromptStepHtml(worksheet, stepIndex, data) {
  const step = worksheet.steps[stepIndex];
  if (!step) return '';

  const hintsHtml = step.helpfulHints && step.helpfulHints.length
    ? `
      <details class="hints-drawer" open>
        <summary>Textbook Helpful Hints (${step.helpfulHints.length})</summary>
        <ul class="hints-list">
          ${step.helpfulHints.map((h) => `<li>${escHtml(h)}</li>`).join('')}
        </ul>
      </details>
    `
    : '';

  const fieldsHtml = step.fields.map((field) => renderFieldHtml(field, data, worksheet)).join('');

  return `
    <div class="wizard-step-card">
      <div class="wizard-step-header">
        <span class="wizard-col-badge">${escHtml(step.columnLabel || `Step ${stepIndex + 1}`)}</span>
        <h2 class="wizard-step-title">${escHtml(step.title)}</h2>
        <p class="wizard-step-desc">${escHtml(step.instruction)}</p>
      </div>
      ${hintsHtml}
      <div class="wizard-fields">
        ${fieldsHtml}
      </div>
    </div>
  `;
}

function renderFieldHtml(field, data, worksheet) {
  const val = data[field.id];

  if (field.type === 'text') {
    return `
      <div class="field-group">
        <label class="field-label" for="fld-${field.id}">${escHtml(field.label)}</label>
        <textarea id="fld-${field.id}" class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-field="${field.id}" placeholder="${escHtml(field.placeholder || '')}">${escHtml(val || '')}</textarea>
      </div>
    `;
  }

  if (field.type === 'textarea') {
    return `
      <div class="field-group">
        <label class="field-label" for="fld-${field.id}">${escHtml(field.label)}</label>
        <textarea id="fld-${field.id}" class="textarea-input" wrap="soft" autocapitalize="sentences" spellcheck="true" data-field="${field.id}" rows="${field.rows || 4}" placeholder="${escHtml(field.placeholder || '')}">${escHtml(val || '')}</textarea>
      </div>
    `;
  }

  if (field.type === 'moods') {
    const moods = Array.isArray(val) ? val : [];
    return `
      <div class="field-group">
        <label class="field-label">${escHtml(field.label)}</label>
        <div class="quick-chips" aria-label="Common moods">
          ${COMMON_MOODS.map((m) => `
            <button type="button" class="chip-btn" data-action="quick-mood" data-field="${field.id}" data-mood="${escHtml(m.name)}" data-group="${m.group}">+ ${escHtml(m.name)}</button>
          `).join('')}
        </div>
        <div class="inline-adder">
          <input type="text" class="text-input" id="custom-mood-input-${field.id}" autocapitalize="words" enterkeyhint="done" placeholder="Custom mood (e.g., Disappointed)…" data-enter-action="add-custom-mood" data-field="${field.id}"/>
          <button type="button" class="btn btn-secondary" data-action="add-custom-mood" data-field="${field.id}">Add Mood</button>
        </div>
        <div class="structured-list">
          ${moods.length === 0 ? `<div class="empty-hint">Select a mood chip above or add your own one-word mood, then adjust its 0–100% intensity slider.</div>` : ''}
          ${moods.map((m, idx) => `
            <div class="mood-item-card ${m.focus ? 'is-focused' : ''}">
              <div class="mood-item-top">
                <strong class="mood-item-name">${escHtml(m.name)}</strong>
                <div class="mood-item-actions">
                  <button type="button" class="mini-toggle ${m.focus ? 'active' : ''}" data-action="toggle-mood-focus" data-field="${field.id}" data-idx="${idx}" title="Circle/mark the main mood you want to examine">
                    ${m.focus ? '★ Examining' : '☆ Mark Main Mood'}
                  </button>
                  <button type="button" class="icon-remove" data-action="remove-item" data-field="${field.id}" data-idx="${idx}" aria-label="Remove ${escHtml(m.name)}">×</button>
                </div>
              </div>
              <div class="slider-row">
                <input type="range" min="0" max="100" step="5" value="${m.rating ?? 50}" class="range-input" data-slider="mood" data-field="${field.id}" data-idx="${idx}" aria-label="${escHtml(m.name)} intensity"/>
                <span class="slider-readout" data-readout="mood-${field.id}-${idx}">${m.rating ?? 50}%</span>
              </div>
              ${renderQuickPctRow('mood', field.id, idx, m.rating ?? 50, true)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (field.type === 'thoughtList') {
    const thoughts = Array.isArray(val) ? val : [];
    const promptGroups = getRelevantMoodPrompts(data.moods || []);
    return `
      <div class="field-group">
        <div class="prompt-bank-box">
          <div class="prompt-bank-title">Click a Textbook Guiding Prompt to Answer It (Worksheet 9.2, p. 114):</div>
          ${promptGroups.map((grp) => `
            <div class="prompt-group-row">
              <span class="prompt-group-tag">${escHtml(grp.tag)}</span>
              <div class="prompt-cards-wrap">
                ${grp.prompts.map((p) => `
                  <button type="button" class="prompt-pill-btn" data-action="pick-thought-prompt" data-prompt="${escHtml(p)}">${escHtml(p)}</button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="thought-composer" id="thought-composer">
          <div class="active-prompt-banner" id="active-thought-prompt-banner" hidden>
            <span class="apb-label">Answering prompt:</span>
            <span id="active-thought-prompt-text"></span>
            <button type="button" class="apb-clear" data-action="clear-thought-prompt">×</button>
          </div>
          <textarea id="new-thought-input" class="textarea-input" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" placeholder="Type an automatic thought or mental image that went through your mind…"></textarea>
          <div class="composer-bar">
            <label class="checkbox-inline">
              <input type="checkbox" id="new-thought-hot"/> Mark as Hot Thought (strongest emotional charge)
            </label>
            <button type="button" class="btn btn-primary" data-action="add-thought" data-field="${field.id}">+ Add to Column 3</button>
          </div>
        </div>

        <div class="structured-list">
          ${thoughts.length === 0 ? `<div class="empty-hint">Add your automatic thoughts above, then click <strong>Mark Hot Thought</strong> on the one thought most closely tied to your strongest mood.</div>` : ''}
          ${thoughts.map((t, idx) => `
            <div class="thought-item-card ${t.hot ? 'is-hot' : ''}">
              <div class="thought-item-body">
                ${t.prompt ? `<div class="item-prompt-ref">Prompt: ${escHtml(t.prompt)}</div>` : ''}
                <textarea class="inline-edit-area" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" data-list-edit="${field.id}" data-idx="${idx}" data-prop="text">${escHtml(t.text)}</textarea>
              </div>
              <div class="thought-item-controls">
                <button type="button" class="mini-toggle hot-toggle ${t.hot ? 'active' : ''}" data-action="set-hot-thought" data-field="${field.id}" data-idx="${idx}">
                  ${t.hot ? '● Hot Thought' : '○ Set as Hot Thought'}
                </button>
                <button type="button" class="icon-remove" data-action="remove-item" data-field="${field.id}" data-idx="${idx}" aria-label="Remove thought">×</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (field.type === 'promptedList') {
    const items = Array.isArray(val) ? val : [];
    const hotThought = (data.thoughts || []).find((t) => t.hot);
    const hotBanner = hotThought
      ? `<div class="context-reminder warm"><strong>Testing Hot Thought:</strong> “${escHtml(hotThought.text)}”</div>`
      : `<div class="context-reminder">Tip: You can mark a <strong>Hot Thought</strong> in Step 3 so it stays visible here as you gather evidence.</div>`;

    return `
      <div class="field-group">
        ${hotBanner}
        <div class="prompt-bank-box">
          <div class="prompt-bank-title">Select a Guiding Question to Answer (adds straight to this column):</div>
          <div class="prompt-cards-grid">
            ${(field.prompts || []).map((p) => `
              <button type="button" class="prompt-card-btn" data-action="pick-list-prompt" data-field="${field.id}" data-prompt="${escHtml(p)}">${escHtml(p)}</button>
            `).join('')}
          </div>
        </div>

        <div class="thought-composer">
          <div class="active-prompt-banner" id="active-list-prompt-banner-${field.id}" hidden>
            <span class="apb-label">Prompt:</span>
            <span id="active-list-prompt-text-${field.id}"></span>
            <button type="button" class="apb-clear" data-action="clear-list-prompt" data-field="${field.id}">×</button>
          </div>
          <textarea id="new-list-input-${field.id}" class="textarea-input" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" placeholder="${escHtml(field.placeholder || 'Write one factual point…')}"></textarea>
          <div class="composer-bar end">
            <button type="button" class="btn btn-primary" data-action="add-prompted-item" data-field="${field.id}">+ Add Evidence</button>
          </div>
        </div>

        <div class="structured-list">
          ${items.length === 0 ? `<div class="empty-hint">No items added yet. Click any guiding question above or write a factual observation directly.</div>` : ''}
          ${items.map((it, idx) => `
            <div class="evidence-item-card">
              <div class="evidence-item-main">
                ${it.prompt ? `<div class="item-prompt-ref">${escHtml(it.prompt)}</div>` : ''}
                <textarea class="inline-edit-area" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" data-list-edit="${field.id}" data-idx="${idx}" data-prop="text">${escHtml(it.text)}</textarea>
              </div>
              <button type="button" class="icon-remove" data-action="remove-item" data-field="${field.id}" data-idx="${idx}" aria-label="Remove evidence">×</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (field.type === 'balancedList') {
    const items = Array.isArray(val) ? val : [];
    const evFor = (data.evidence_for || []).filter((e) => (e.text || '').trim());
    const evAgainst = (data.evidence_against || []).filter((e) => (e.text || '').trim());

    return `
      <div class="field-group">
        <div class="evidence-recap-grid">
          <div class="recap-col">
            <div class="recap-col-title">Column 4 · Supports Hot Thought</div>
            ${evFor.length ? `<ul>${evFor.map((e) => `<li>${escHtml(e.text)}</li>`).join('')}</ul>` : '<p class="muted-text">No supporting facts added yet.</p>'}
          </div>
          <div class="recap-col">
            <div class="recap-col-title">Column 5 · Does Not Support Hot Thought</div>
            ${evAgainst.length ? `<ul>${evAgainst.map((e) => `<li>${escHtml(e.text)}</li>`).join('')}</ul>` : '<p class="muted-text">No counter-evidence added yet.</p>'}
          </div>
        </div>

        <div class="and-builder-box">
          <div class="and-builder-title">Textbook "AND" Balanced Thought Builder (Chapter 9, p. 100)</div>
          <p class="and-builder-sub">Combine one honest summary of Column 4 with one honest summary of Column 5 using the word <strong>and</strong>:</p>
          <div class="and-builder-inputs">
            <textarea id="and-part-1" class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" placeholder="Even though [summary of Column 4 supporting facts]…"></textarea>
            <span class="and-joiner">AND</span>
            <textarea id="and-part-2" class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" placeholder="[summary of Column 5 counter-evidence / wider truth]…"></textarea>
            <button type="button" class="btn btn-secondary" data-action="compose-and-thought" data-field="${field.id}">Combine Into Column 6</button>
          </div>
        </div>

        <div class="thought-composer">
          <label class="field-label" for="new-balanced-input">Write an Alternative or Balanced Thought</label>
          <textarea id="new-balanced-input" class="textarea-input" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" placeholder="Write a realistic, balanced perspective that fits all the evidence…"></textarea>
          <div class="composer-bar">
            <div class="inline-slider-group">
              <span>Belief:</span>
              <input type="range" id="new-balanced-belief" min="0" max="100" step="5" value="75" class="range-input compact" data-live-readout="new-balanced-belief-out"/>
              <strong id="new-balanced-belief-out">75%</strong>
            </div>
            <button type="button" class="btn btn-primary" data-action="add-balanced" data-field="${field.id}">+ Add Balanced Thought</button>
          </div>
        </div>

        <div class="structured-list">
          ${items.length === 0 ? `<div class="empty-hint">Use the "AND" builder or write your own balanced thought above, then rate how believable it feels (0–100%).</div>` : ''}
          ${items.map((b, idx) => `
            <div class="balanced-item-card">
              <textarea class="inline-edit-area" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" data-list-edit="${field.id}" data-idx="${idx}" data-prop="text">${escHtml(b.text)}</textarea>
              <div class="balanced-item-footer">
                <div class="slider-row">
                  <span class="small-label">How much I believe this:</span>
                  <input type="range" min="0" max="100" step="5" value="${b.belief ?? 50}" class="range-input" data-slider="balanced" data-field="${field.id}" data-idx="${idx}"/>
                  <span class="slider-readout" data-readout="balanced-${field.id}-${idx}">${b.belief ?? 50}%</span>
                </div>
                <button type="button" class="icon-remove" data-action="remove-item" data-field="${field.id}" data-idx="${idx}" aria-label="Remove balanced thought">×</button>
              </div>
              ${renderQuickPctRow('balanced', field.id, idx, b.belief ?? 50, true)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (field.type === 'moodRerate') {
    const afterList = syncMoodsAfter(data);
    return `
      <div class="field-group">
        <div class="structured-list">
          ${afterList.length === 0 ? `<div class="empty-hint">Add your starting moods in Step 2 first—they will automatically appear here to re-rate.</div>` : ''}
          ${afterList.map((m, idx) => {
            const orig = typeof m.originalRating === 'number' ? m.originalRating : null;
            const delta = orig !== null ? (m.rating - orig) : null;
            return `
              <div class="mood-item-card">
                <div class="mood-item-top">
                  <div>
                    <strong class="mood-item-name">${escHtml(m.name)}</strong>
                    ${orig !== null
                      ? `<span class="orig-badge">Was ${orig}%</span>`
                      : `<span class="new-badge">New mood</span>`}
                  </div>
                  <div class="mood-item-actions">
                    ${delta !== null
                      ? `<span class="delta-pill ${delta < 0 ? 'better' : delta > 0 ? 'higher' : 'same'}" data-delta-readout="${idx}">${delta > 0 ? '+' : ''}${delta}%</span>`
                      : `<button type="button" class="icon-remove" data-action="remove-after-mood" data-idx="${idx}">×</button>`}
                  </div>
                </div>
                <div class="slider-row">
                  <input type="range" min="0" max="100" step="5" value="${m.rating ?? 50}" class="range-input" data-slider="moodAfter" data-field="${field.id}" data-idx="${idx}"/>
                  <span class="slider-readout" data-readout="moodAfter-${field.id}-${idx}">${m.rating ?? 50}%</span>
                </div>
                ${renderQuickPctRow('moodAfter', field.id, idx, m.rating ?? 50, true)}
              </div>
            `;
          }).join('')}
        </div>
        <div class="inline-adder" style="margin-top:12px;">
          <input type="text" class="text-input" id="new-after-mood-input" autocapitalize="words" enterkeyhint="done" placeholder="New mood (e.g., Relieved, Calmer)…" data-enter-action="add-new-after-mood" data-field="${field.id}"/>
          <button type="button" class="btn btn-secondary" data-action="add-new-after-mood" data-field="${field.id}">+ Add Mood</button>
        </div>
      </div>
    `;
  }

  if (field.type === 'actionRows') {
    const rows = Array.isArray(val) && val.length ? val : [createEmptyRow(field.columns)];
    return `
      <div class="field-group">
        <div class="structured-list">
          ${rows.map((row, rIdx) => `
            <div class="row-builder-card">
              <div class="row-builder-head">
                <strong>Entry ${rIdx + 1}</strong>
                ${rows.length > 1 ? `<button type="button" class="btn-link-danger" data-action="remove-row" data-field="${field.id}" data-idx="${rIdx}">Remove</button>` : ''}
              </div>
              <div class="row-builder-grid">
                ${field.columns.map((col) => `
                  <div class="mini-field">
                    <label>${escHtml(col.label)}</label>
                    <textarea class="textarea-input compact" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" data-row-edit="${field.id}" data-idx="${rIdx}" data-key="${col.key}" placeholder="${escHtml(col.placeholder || '')}">${escHtml(row[col.key] || '')}</textarea>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn btn-secondary" data-action="add-row" data-field="${field.id}" style="margin-top:10px;">+ Add Another Entry</button>
      </div>
    `;
  }

  if (field.type === 'twoByTwo') {
    const m = val || {};
    return `
      <div class="field-group">
        <div class="matrix-2x2">
          <div class="matrix-cell">
            <label class="matrix-label good">Advantages of Reaching This Goal</label>
            <textarea class="textarea-input" rows="4" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="adv_reach" placeholder="What good things happen if you reach this goal?">${escHtml(m.adv_reach || '')}</textarea>
          </div>
          <div class="matrix-cell">
            <label class="matrix-label">Advantages of NOT Reaching This Goal</label>
            <textarea class="textarea-input" rows="4" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="adv_not" placeholder="What feels comfortable or safe about keeping things as they are?">${escHtml(m.adv_not || '')}</textarea>
          </div>
          <div class="matrix-cell">
            <label class="matrix-label">Disadvantages of Reaching This Goal</label>
            <textarea class="textarea-input" rows="4" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="disadv_reach" placeholder="What effort, discomfort, or risks come with change?">${escHtml(m.disadv_reach || '')}</textarea>
          </div>
          <div class="matrix-cell">
            <label class="matrix-label warn">Disadvantages of NOT Reaching This Goal</label>
            <textarea class="textarea-input" rows="4" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="disadv_not" placeholder="What does it cost you if nothing changes?">${escHtml(m.disadv_not || '')}</textarea>
          </div>
        </div>
      </div>
    `;
  }

  if (field.type === 'ifThen') {
    const it = val || {};
    return `
      <div class="field-group">
        <div class="ifthen-card">
          <div class="ifthen-row">
            <span class="ifthen-kw">If I</span>
            <textarea class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="if_part" placeholder="e.g., hand in my work before it is perfect">${escHtml(it.if_part || '')}</textarea>
          </div>
          <div class="ifthen-row">
            <span class="ifthen-kw">then</span>
            <textarea class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="then_part" placeholder="e.g., I will be criticized and lose respect">${escHtml(it.then_part || '')}</textarea>
          </div>
          <div class="ifthen-divider">Optional flip side (Worksheet 11.1):</div>
          <div class="ifthen-row">
            <span class="ifthen-kw">If I don’t</span>
            <textarea class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="if_not_part" placeholder="e.g., spend hours re-checking every detail">${escHtml(it.if_not_part || '')}</textarea>
          </div>
          <div class="ifthen-row">
            <span class="ifthen-kw">then</span>
            <textarea class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="then_not_part" placeholder="e.g., disaster will happen">${escHtml(it.then_not_part || '')}</textarea>
          </div>
        </div>
        <div class="field-group" style="margin-top:12px;">
          <label class="field-label">Full Assumption Statement to Test on Worksheet 11.2 (optional custom phrasing)</label>
          <textarea class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="tested_statement" placeholder="Leave blank to auto-compose from the If… then… fields above">${escHtml(it.tested_statement || '')}</textarea>
        </div>
      </div>
    `;
  }

  if (field.type === 'downwardChain') {
    const dw = val || { target: 'self', situation: '', initial_thought: '', chain: ['', '', ''] };
    const qMap = {
      self: 'If this is true, what does this say or mean about me?',
      others: 'If this is true, what does this say or mean about other people?',
      world: 'If this is true, what does this say or mean about the world (or my life)?'
    };
    const qText = qMap[dw.target] || qMap.self;
    return `
      <div class="field-group">
        <label class="field-label">Which Core Belief Domain Are You Exploring?</label>
        <div class="segmented-bar">
          <button type="button" class="seg-btn ${dw.target === 'self' ? 'active' : ''}" data-action="set-downward-target" data-field="${field.id}" data-target="self">12.2 · About Myself</button>
          <button type="button" class="seg-btn ${dw.target === 'others' ? 'active' : ''}" data-action="set-downward-target" data-field="${field.id}" data-target="others">12.3 · About Other People</button>
          <button type="button" class="seg-btn ${dw.target === 'world' ? 'active' : ''}" data-action="set-downward-target" data-field="${field.id}" data-target="world">12.4 · About the World / Life</button>
        </div>

        <div class="field-group" style="margin-top:14px;">
          <label class="field-label">Situation (connected to a strong mood)</label>
          <textarea class="textarea-input" rows="3" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="situation" placeholder="Briefly describe the triggering situation…">${escHtml(dw.situation || '')}</textarea>
        </div>
        <div class="field-group">
          <label class="field-label">Starting Automatic Thought</label>
          <textarea class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-obj-field="${field.id}" data-key="initial_thought" placeholder="e.g., My friend didn’t text me back all weekend.">${escHtml(dw.initial_thought || '')}</textarea>
        </div>

        <div class="downward-steps-wrap">
          ${(dw.chain || []).map((stepVal, idx) => `
            <div class="downward-arrow-prompt">↓ ${escHtml(qText)}</div>
            <div class="downward-step-row">
              <textarea class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" data-chain-edit="${field.id}" data-idx="${idx}" placeholder="Level ${idx + 1} meaning… (stop when you hit an absolute core belief)">${escHtml(stepVal || '')}</textarea>
              ${dw.chain.length > 1 ? `<button type="button" class="icon-remove" data-action="remove-chain-step" data-field="${field.id}" data-idx="${idx}">×</button>` : ''}
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn btn-secondary" data-action="add-chain-step" data-field="${field.id}" style="margin-top:10px;">↓ Ask Deeper One More Level</button>
      </div>
    `;
  }

  if (field.type === 'fearItems') {
    const items = Array.isArray(val) ? val : [];
    return `
      <div class="field-group">
        <div class="thought-composer">
          <textarea id="new-fear-input" class="textarea-input single-wrap" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" placeholder="Describe a situation, place, or conversation you avoid because of anxiety…" data-enter-action="add-fear-item" data-field="${field.id}"></textarea>
          <div class="composer-bar">
            <div class="inline-slider-group">
              <span>Anxiety (0–100):</span>
              <input type="range" id="new-fear-rating" min="0" max="100" step="5" value="50" class="range-input compact" data-live-readout="new-fear-rating-out"/>
              <strong id="new-fear-rating-out">50</strong>
            </div>
            <button type="button" class="btn btn-primary" data-action="add-fear-item" data-field="${field.id}">+ Add to Fear Ladder</button>
          </div>
        </div>

        <div class="structured-list">
          ${items.length === 0 ? `<div class="empty-hint">Add 3 to 8 avoided situations in any order—Worksheet 14.5 automatically ranks them from lowest anxiety (bottom rung) to highest (top rung).</div>` : ''}
          ${items.map((it, idx) => `
            <div class="mood-item-card">
              <div class="mood-item-top align-start">
                <textarea class="inline-title-input single-wrap" rows="2" wrap="soft" autocapitalize="sentences" spellcheck="true" data-list-edit="${field.id}" data-idx="${idx}" data-prop="situation">${escHtml(it.situation)}</textarea>
                <button type="button" class="icon-remove" data-action="remove-item" data-field="${field.id}" data-idx="${idx}">×</button>
              </div>
              <div class="slider-row">
                <span class="small-label">Anxiety:</span>
                <input type="range" min="0" max="100" step="5" value="${it.rating ?? 50}" class="range-input" data-slider="fear" data-field="${field.id}" data-idx="${idx}"/>
                <span class="slider-readout" data-readout="fear-${field.id}-${idx}">${it.rating ?? 50}</span>
              </div>
              ${renderQuickPctRow('fear', field.id, idx, it.rating ?? 50, false)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (field.type === 'pieFactors') {
    const factors = Array.isArray(val) ? val : [];
    const total = factors.reduce((a, b) => a + (Number(b.pct) || 0), 0);
    const diff = 100 - total;
    return `
      <div class="field-group">
        <div class="pie-balance-bar ${total === 100 ? 'is-ok' : 'is-off'}">
          <span>Total Responsibility Allocated: <strong>${total}%</strong> / 100%</span>
          ${diff !== 0
            ? `<button type="button" class="btn-chip" data-action="assign-remainder-self" data-field="${field.id}">Assign remaining ${diff > 0 ? `+${diff}%` : `${diff}%`} to Me</button>`
            : `<span class="ok-badge">Balanced at 100%</span>`}
        </div>

        <div class="structured-list">
          ${factors.map((f, idx) => {
            const color = f.isSelf ? '#B85D3B' : PIE_PALETTE[idx % PIE_PALETTE.length];
            return `
              <div class="mood-item-card ${f.isSelf ? 'is-self-factor' : ''}">
                <div class="mood-item-top align-start">
                  <span class="ws-pie-dot" style="background:${color};margin-top:8px;"></span>
                  <textarea class="inline-title-input single-wrap" rows="2" wrap="soft" autocapitalize="sentences" spellcheck="true" data-list-edit="${field.id}" data-idx="${idx}" data-prop="label" placeholder="${f.isSelf ? 'My own portion of responsibility…' : 'Other person, timing, system, or circumstance…'}">${escHtml(f.label)}</textarea>
                  ${f.isSelf
                    ? `<span class="self-tag">Rate Last</span>`
                    : `<button type="button" class="icon-remove" data-action="remove-item" data-field="${field.id}" data-idx="${idx}">×</button>`}
                </div>
                <div class="slider-row">
                  <input type="range" min="0" max="100" step="5" value="${f.pct ?? 0}" class="range-input" data-slider="pie" data-field="${field.id}" data-idx="${idx}"/>
                  <span class="slider-readout" data-readout="pie-${field.id}-${idx}">${f.pct ?? 0}%</span>
                </div>
                ${renderQuickPctRow('pie', field.id, idx, f.pct ?? 0, true)}
              </div>
            `;
          }).join('')}
        </div>
        <button type="button" class="btn btn-secondary" data-action="add-pie-factor" data-field="${field.id}" style="margin-top:10px;">+ Add Another Contributing Factor (Above Me)</button>
      </div>
    `;
  }

  if (field.type === 'skillsPicker') {
    const selected = new Set(Array.isArray(val) ? val : []);
    return `
      <div class="field-group">
        <label class="field-label">${escHtml(field.label)}</label>
        <div class="skills-picker-groups">
          ${MOM_SKILLS_CHECKLIST.map((grp) => `
            <div class="skills-group-box">
              <div class="skills-group-title">${escHtml(grp.group)}</div>
              <div class="skills-check-list">
                ${grp.items.map((skill) => `
                  <label class="skill-check-item">
                    <input type="checkbox" data-skill-toggle="${field.id}" value="${escHtml(skill)}" ${selected.has(skill) ? 'checked' : ''}/>
                    <span>${escHtml(skill)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (field.type === 'inventory') {
    const scores = val || {};
    let total = 0;
    let answered = 0;
    let safetyHit = false;
    field.items.forEach((_, idx) => {
      if (scores[idx] !== undefined && scores[idx] !== null && scores[idx] !== '') {
        const n = Number(scores[idx]);
        total += n;
        answered++;
        if ((field.safetyIndices || []).includes(idx) && n > 0) safetyHit = true;
      }
    });

    return `
      <div class="field-group">
        <div class="inventory-score-banner">
          <div>
            <div class="inv-score-label">Current Total Score</div>
            <div class="inv-score-sub">${answered} of ${field.items.length} symptoms rated · Non-diagnostic progress tracker</div>
          </div>
          <div class="inv-score-value" id="inv-live-total">${total} <span>/ ${field.maxScore}</span></div>
        </div>
        ${safetyHit ? `
          <div class="safety-alert-box">
            <strong>Support Reminder:</strong> Because you noted thoughts of death or suicide over the past week, please consider reaching out to a healthcare or mental health professional—or call/text <strong>988</strong> (US/Canada Suicide & Crisis Lifeline) or your local emergency support right away.
          </div>
        ` : ''}
        <div class="inventory-items-list">
          ${field.items.map((txt, idx) => {
            const cur = scores[idx];
            return `
              <div class="inv-item-row">
                <div class="inv-item-text"><span class="inv-num">${idx + 1}.</span> ${escHtml(txt)}</div>
                <div class="inv-scale-btns" role="radiogroup" aria-label="${escHtml(txt)}">
                  ${[
                    [0, '0 · Not at all'],
                    [1, '1 · Sometimes'],
                    [2, '2 · Frequently'],
                    [3, '3 · Most of the time']
                  ].map(([n, lbl]) => `
                    <button type="button" class="inv-btn ${Number(cur) === n && cur !== undefined ? 'active' : ''}" data-action="set-inv-score" data-field="${field.id}" data-idx="${idx}" data-score="${n}" title="${lbl}">
                      <strong>${n}</strong><span>${lbl.split(' · ')[1]}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  return '';
}

// Keep Column 7 (moods_after) synchronized with Column 2 (moods) while preserving user's re-rated values
export function syncMoodsAfter(data) {
  const baseMoods = Array.isArray(data.moods) ? data.moods : [];
  const existing = Array.isArray(data.moods_after) ? data.moods_after : [];
  const synced = [];

  for (const m of baseMoods) {
    const found = existing.find((e) => e.id === m.id || (e.name && m.name && e.name.toLowerCase() === m.name.toLowerCase()));
    synced.push({
      id: m.id,
      name: m.name,
      originalRating: m.rating ?? 50,
      rating: found ? found.rating : (m.rating ?? 50),
      isNew: false
    });
  }
  for (const e of existing) {
    if (e.isNew) synced.push(e);
  }
  data.moods_after = synced;
  return synced;
}

export function bindWizardEvents(container, state, { onDataMutated, onStructuralChange }) {
  function applySliderValue(kind, f, idx, rawVal) {
    const num = Math.max(0, Math.min(100, Math.round(Number(rawVal) || 0)));
    const data = state.data;
    const slider = container.querySelector(`[data-slider="${kind}"][data-field="${f}"][data-idx="${idx}"]`);
    if (slider) slider.value = String(num);
    const readout = container.querySelector(`[data-readout="${kind}-${f}-${idx}"]`);

    if (kind === 'mood' && Array.isArray(data[f]) && data[f][idx]) {
      data[f][idx].rating = num;
      if (readout) readout.textContent = `${num}%`;
    } else if (kind === 'balanced' && Array.isArray(data[f]) && data[f][idx]) {
      data[f][idx].belief = num;
      if (readout) readout.textContent = `${num}%`;
    } else if (kind === 'moodAfter' && Array.isArray(data[f]) && data[f][idx]) {
      data[f][idx].rating = num;
      if (readout) readout.textContent = `${num}%`;
      const orig = data[f][idx].originalRating;
      const deltaEl = container.querySelector(`[data-delta-readout="${idx}"]`);
      if (deltaEl && typeof orig === 'number') {
        const d = num - orig;
        deltaEl.textContent = `${d > 0 ? '+' : ''}${d}%`;
        deltaEl.className = `delta-pill ${d < 0 ? 'better' : d > 0 ? 'higher' : 'same'}`;
      }
    } else if (kind === 'fear' && Array.isArray(data[f]) && data[f][idx]) {
      data[f][idx].rating = num;
      if (readout) readout.textContent = `${num}`;
    } else if (kind === 'pie' && Array.isArray(data[f]) && data[f][idx]) {
      data[f][idx].pct = num;
      if (readout) readout.textContent = `${num}%`;
      const total = data[f].reduce((a, b) => a + (Number(b.pct) || 0), 0);
      const bar = container.querySelector('.pie-balance-bar');
      if (bar) {
        bar.className = `pie-balance-bar ${total === 100 ? 'is-ok' : 'is-off'}`;
        const strong = bar.querySelector('strong');
        if (strong) strong.textContent = `${total}%`;
      }
    }

    // Highlight matching quick-preset button if present
    container.querySelectorAll(`[data-action="set-slider-preset"][data-kind="${kind}"][data-field="${f}"][data-idx="${idx}"]`).forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.val) === num);
    });

    onDataMutated();
  }

  // 1. Live text/textarea inputs — update state + live preview WITHOUT losing input focus!
  container.addEventListener('input', (e) => {
    const el = e.target;
    const data = state.data;

    if (el.tagName === 'TEXTAREA') {
      autoResizeTextarea(el);
    }

    if (el.dataset.field && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && !el.dataset.slider && !el.dataset.enterAction) {
      data[el.dataset.field] = el.value;
      onDataMutated();
      return;
    }

    if (el.dataset.objField) {
      const f = el.dataset.objField;
      const k = el.dataset.key;
      if (!data[f] || typeof data[f] !== 'object') data[f] = {};
      data[f][k] = el.value;
      onDataMutated();
      return;
    }

    if (el.dataset.listEdit) {
      const f = el.dataset.listEdit;
      const idx = Number(el.dataset.idx);
      const prop = el.dataset.prop;
      if (Array.isArray(data[f]) && data[f][idx]) {
        data[f][idx][prop] = el.value;
        onDataMutated();
      }
      return;
    }

    if (el.dataset.rowEdit) {
      const f = el.dataset.rowEdit;
      const idx = Number(el.dataset.idx);
      const key = el.dataset.key;
      if (Array.isArray(data[f]) && data[f][idx]) {
        data[f][idx][key] = el.value;
        onDataMutated();
      }
      return;
    }

    if (el.dataset.chainEdit) {
      const f = el.dataset.chainEdit;
      const idx = Number(el.dataset.idx);
      if (data[f] && Array.isArray(data[f].chain)) {
        data[f].chain[idx] = el.value;
        onDataMutated();
      }
      return;
    }

    if (el.dataset.liveReadout) {
      const out = container.querySelector(`#${el.dataset.liveReadout}`);
      if (out) out.textContent = el.id.includes('fear') ? el.value : `${el.value}%`;
      return;
    }

    if (el.dataset.slider) {
      applySliderValue(el.dataset.slider, el.dataset.field, Number(el.dataset.idx), Number(el.value));
    }
  });

  // 2. Checkbox changes (skills picker)
  container.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.skillToggle) {
      const f = el.dataset.skillToggle;
      const list = Array.isArray(state.data[f]) ? [...state.data[f]] : [];
      if (el.checked) {
        if (!list.includes(el.value)) list.push(el.value);
      } else {
        const i = list.indexOf(el.value);
        if (i !== -1) list.splice(i, 1);
      }
      state.data[f] = list;
      onDataMutated();
    }
  });

  // 3. Enter key shortcuts for quick add inputs (Shift+Enter inserts newline in textareas)
  container.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && e.target.dataset.enterAction) {
      e.preventDefault();
      const action = e.target.dataset.enterAction;
      const btn = container.querySelector(`[data-action="${action}"][data-field="${e.target.dataset.field}"]`);
      if (btn) btn.click();
    }
  });

  // 4. Button actions
  let pendingThoughtPrompt = '';
  const pendingListPrompts = {};

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const f = btn.dataset.field;
    const data = state.data;

    if (action === 'set-slider-preset') {
      applySliderValue(btn.dataset.kind, f, Number(btn.dataset.idx), Number(btn.dataset.val));
      return;
    }

    if (action === 'nudge-slider') {
      const kind = btn.dataset.kind;
      const idx = Number(btn.dataset.idx);
      const delta = Number(btn.dataset.delta);
      const slider = container.querySelector(`[data-slider="${kind}"][data-field="${f}"][data-idx="${idx}"]`);
      const cur = slider ? Number(slider.value) : 50;
      applySliderValue(kind, f, idx, cur + delta);
      return;
    }

    if (action === 'quick-mood') {
      if (!Array.isArray(data[f])) data[f] = [];
      const name = btn.dataset.mood;
      if (!data[f].some((m) => m.name.toLowerCase() === name.toLowerCase())) {
        data[f].push({ id: uid('m'), name, rating: 70, focus: data[f].length === 0, group: btn.dataset.group });
        onStructuralChange();
      }
      return;
    }

    if (action === 'add-custom-mood') {
      const inp = container.querySelector(`#custom-mood-input-${f}`);
      const name = (inp?.value || '').trim();
      if (!name) return;
      if (!Array.isArray(data[f])) data[f] = [];
      data[f].push({ id: uid('m'), name, rating: 70, focus: data[f].length === 0 });
      onStructuralChange();
      return;
    }

    if (action === 'toggle-mood-focus') {
      const idx = Number(btn.dataset.idx);
      if (Array.isArray(data[f]) && data[f][idx]) {
        data[f].forEach((m, i) => { m.focus = i === idx ? !m.focus : false; });
        onStructuralChange();
      }
      return;
    }

    if (action === 'pick-thought-prompt') {
      pendingThoughtPrompt = btn.dataset.prompt || '';
      const banner = container.querySelector('#active-thought-prompt-banner');
      const txt = container.querySelector('#active-thought-prompt-text');
      const area = container.querySelector('#new-thought-input');
      if (banner && txt) {
        txt.textContent = pendingThoughtPrompt;
        banner.hidden = false;
      }
      if (area) area.focus();
      return;
    }

    if (action === 'clear-thought-prompt') {
      pendingThoughtPrompt = '';
      const banner = container.querySelector('#active-thought-prompt-banner');
      if (banner) banner.hidden = true;
      return;
    }

    if (action === 'add-thought') {
      const area = container.querySelector('#new-thought-input');
      const hotCb = container.querySelector('#new-thought-hot');
      const text = (area?.value || '').trim();
      if (!text) { area?.focus(); return; }
      if (!Array.isArray(data[f])) data[f] = [];
      const isHot = Boolean(hotCb?.checked) || data[f].length === 0;
      if (isHot) data[f].forEach((t) => { t.hot = false; });
      data[f].push({ id: uid('t'), text, hot: isHot, prompt: pendingThoughtPrompt || '' });
      pendingThoughtPrompt = '';
      onStructuralChange();
      return;
    }

    if (action === 'set-hot-thought') {
      const idx = Number(btn.dataset.idx);
      if (Array.isArray(data[f])) {
        data[f].forEach((t, i) => { t.hot = i === idx; });
        onStructuralChange();
      }
      return;
    }

    if (action === 'pick-list-prompt') {
      pendingListPrompts[f] = btn.dataset.prompt || '';
      const banner = container.querySelector(`#active-list-prompt-banner-${f}`);
      const txt = container.querySelector(`#active-list-prompt-text-${f}`);
      const area = container.querySelector(`#new-list-input-${f}`);
      if (banner && txt) {
        txt.textContent = pendingListPrompts[f];
        banner.hidden = false;
      }
      if (area) area.focus();
      return;
    }

    if (action === 'clear-list-prompt') {
      pendingListPrompts[f] = '';
      const banner = container.querySelector(`#active-list-prompt-banner-${f}`);
      if (banner) banner.hidden = true;
      return;
    }

    if (action === 'add-prompted-item') {
      const area = container.querySelector(`#new-list-input-${f}`);
      const text = (area?.value || '').trim();
      if (!text) { area?.focus(); return; }
      if (!Array.isArray(data[f])) data[f] = [];
      data[f].push({ id: uid('ev'), text, prompt: pendingListPrompts[f] || '' });
      pendingListPrompts[f] = '';
      onStructuralChange();
      return;
    }

    if (action === 'compose-and-thought') {
      const p1 = (container.querySelector('#and-part-1')?.value || '').trim();
      const p2 = (container.querySelector('#and-part-2')?.value || '').trim();
      if (!p1 && !p2) return;
      const combined = p1 && p2 ? `${p1}, and ${p2.charAt(0).toLowerCase() + p2.slice(1)}` : (p1 || p2);
      const area = container.querySelector('#new-balanced-input');
      if (area) {
        area.value = combined;
        autoResizeTextarea(area);
        area.focus();
      }
      return;
    }

    if (action === 'add-balanced') {
      const area = container.querySelector('#new-balanced-input');
      const slider = container.querySelector('#new-balanced-belief');
      const text = (area?.value || '').trim();
      if (!text) { area?.focus(); return; }
      if (!Array.isArray(data[f])) data[f] = [];
      data[f].push({ id: uid('bt'), text, belief: Number(slider?.value ?? 75) });
      onStructuralChange();
      return;
    }

    if (action === 'add-new-after-mood') {
      const inp = container.querySelector('#new-after-mood-input');
      const name = (inp?.value || '').trim();
      if (!name) return;
      syncMoodsAfter(data);
      data.moods_after.push({ id: uid('ma'), name, rating: 50, isNew: true });
      onStructuralChange();
      return;
    }

    if (action === 'remove-after-mood') {
      const idx = Number(btn.dataset.idx);
      if (Array.isArray(data.moods_after)) {
        data.moods_after.splice(idx, 1);
        onStructuralChange();
      }
      return;
    }

    if (action === 'add-row') {
      const step = state.worksheet.steps[state.stepIndex];
      const fieldDef = step.fields.find((x) => x.id === f);
      if (!Array.isArray(data[f])) data[f] = [];
      data[f].push(createEmptyRow(fieldDef.columns));
      onStructuralChange();
      return;
    }

    if (action === 'remove-row') {
      const idx = Number(btn.dataset.idx);
      if (Array.isArray(data[f]) && data[f].length > 1) {
        data[f].splice(idx, 1);
        onStructuralChange();
      }
      return;
    }

    if (action === 'set-downward-target') {
      if (!data[f]) data[f] = { target: 'self', situation: '', initial_thought: '', chain: ['', '', ''] };
      data[f].target = btn.dataset.target;
      onStructuralChange();
      return;
    }

    if (action === 'add-chain-step') {
      if (!data[f]) data[f] = { target: 'self', situation: '', initial_thought: '', chain: [] };
      data[f].chain.push('');
      onStructuralChange();
      return;
    }

    if (action === 'remove-chain-step') {
      const idx = Number(btn.dataset.idx);
      if (data[f] && Array.isArray(data[f].chain) && data[f].chain.length > 1) {
        data[f].chain.splice(idx, 1);
        onStructuralChange();
      }
      return;
    }

    if (action === 'add-fear-item') {
      const inp = container.querySelector('#new-fear-input');
      const slider = container.querySelector('#new-fear-rating');
      const situation = (inp?.value || '').trim();
      if (!situation) { inp?.focus(); return; }
      if (!Array.isArray(data[f])) data[f] = [];
      data[f].push({ id: uid('fr'), situation, rating: Number(slider?.value ?? 50) });
      onStructuralChange();
      return;
    }

    if (action === 'add-pie-factor') {
      if (!Array.isArray(data[f])) data[f] = [];
      const selfIdx = data[f].findIndex((x) => x.isSelf);
      const newFactor = { id: uid('pf'), label: '', pct: 0, isSelf: false };
      if (selfIdx >= 0) data[f].splice(selfIdx, 0, newFactor);
      else data[f].push(newFactor);
      onStructuralChange();
      return;
    }

    if (action === 'assign-remainder-self') {
      if (!Array.isArray(data[f])) return;
      const selfFactor = data[f].find((x) => x.isSelf);
      if (!selfFactor) return;
      const othersSum = data[f].filter((x) => !x.isSelf).reduce((a, b) => a + (Number(b.pct) || 0), 0);
      selfFactor.pct = Math.max(0, Math.min(100, 100 - othersSum));
      onStructuralChange();
      return;
    }

    if (action === 'set-inv-score') {
      const idx = Number(btn.dataset.idx);
      const score = Number(btn.dataset.score);
      if (!data[f] || typeof data[f] !== 'object') data[f] = {};
      data[f][idx] = score;
      onStructuralChange();
      return;
    }

    if (action === 'remove-item') {
      const idx = Number(btn.dataset.idx);
      if (Array.isArray(data[f])) {
        data[f].splice(idx, 1);
        onStructuralChange();
      }
      return;
    }
  });
}
