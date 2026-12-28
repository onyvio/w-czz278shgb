// Renders an authentic, live-updating Mind Over Mood worksheet sheet directly in the DOM.
// Uses the exact same semantic documentModel as the DOCX and PDF exporters, plus crisp SVG
// visuals (Five-Part Model diagram, Responsibility Pie chart, Fear Ladder, Mood Shifts).

import { buildDocumentModel } from '../exporters/documentModel.js';

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTextHtml(str) {
  return escHtml(str).replace(/\n/g, '<br>');
}

function renderFivePartSvg(data) {
  const snippet = (txt, fallback) => {
    const clean = (txt || '').trim();
    if (!clean) return fallback;
    return clean.length > 52 ? clean.slice(0, 50) + '…' : clean;
  };
  const moodsTxt = Array.isArray(data.moods) && data.moods.length
    ? data.moods.map((m) => `${m.name} ${m.rating}%`).join(', ')
    : 'Not entered yet';

  return `
    <div class="ws-fivepart-diagram" aria-label="Five-Part CBT Model Diagram">
      <div class="fp-env-box">
        <span class="fp-kicker">Environment / Life Changes / Situations</span>
        <p>${escHtml(snippet(data.environment, 'Recent changes, stressors, or life situations…'))}</p>
      </div>
      <div class="fp-inner-grid">
        <svg class="fp-arrows-svg" viewBox="0 0 360 190" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker id="fpArrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 z" fill="var(--mom-accent)" opacity="0.6"/>
            </marker>
          </defs>
          <line x1="125" y1="35" x2="235" y2="35" stroke="var(--mom-accent)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55" marker-end="url(#fpArrow)"/>
          <line x1="235" y1="45" x2="125" y2="45" stroke="var(--mom-accent)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55" marker-end="url(#fpArrow)"/>
          <line x1="125" y1="145" x2="235" y2="145" stroke="var(--mom-accent)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55" marker-end="url(#fpArrow)"/>
          <line x1="235" y1="155" x2="125" y2="155" stroke="var(--mom-accent)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55" marker-end="url(#fpArrow)"/>
          <line x1="65" y1="68" x2="65" y2="122" stroke="var(--mom-accent)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55" marker-end="url(#fpArrow)"/>
          <line x1="295" y1="68" x2="295" y2="122" stroke="var(--mom-accent)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55" marker-end="url(#fpArrow)"/>
          <line x1="115" y1="65" x2="245" y2="125" stroke="var(--mom-accent)" stroke-width="1.3" opacity="0.35"/>
          <line x1="245" y1="65" x2="115" y2="125" stroke="var(--mom-accent)" stroke-width="1.3" opacity="0.35"/>
        </svg>
        <div class="fp-node fp-thoughts">
          <span class="fp-kicker">Thoughts</span>
          <p>${escHtml(snippet(data.thoughts, 'Automatic thoughts & images…'))}</p>
        </div>
        <div class="fp-node fp-moods">
          <span class="fp-kicker">Moods</span>
          <p>${escHtml(snippet(moodsTxt, 'Single-word moods & ratings…'))}</p>
        </div>
        <div class="fp-node fp-behaviors">
          <span class="fp-kicker">Behaviors</span>
          <p>${escHtml(snippet(data.behaviors, 'Actions & avoidance…'))}</p>
        </div>
        <div class="fp-node fp-physical">
          <span class="fp-kicker">Physical Reactions</span>
          <p>${escHtml(snippet(data.physical, 'Body sensations, sleep, energy…'))}</p>
        </div>
      </div>
    </div>
  `;
}

function renderPieSvg(slices) {
  const total = slices.reduce((a, b) => a + (Number(b.pct) || 0), 0);
  const cx = 90, cy = 90, r = 78;

  let paths = '';
  if (total <= 0) {
    paths = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--mom-border-subtle)" stroke="var(--mom-surface)" stroke-width="2"/>
             <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--mom-muted)" font-size="12" font-weight="600">Add % slices</text>`;
  } else {
    let angle = -Math.PI / 2;
    for (const s of slices) {
      const pct = Number(s.pct) || 0;
      if (pct <= 0) continue;
      if (pct >= total) {
        paths += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.color}" stroke="var(--mom-surface)" stroke-width="2"/>`;
        break;
      }
      const sweep = (pct / total) * Math.PI * 2;
      const x1 = cx + r * Math.cos(angle);
      const y1 = cy + r * Math.sin(angle);
      const x2 = cx + r * Math.cos(angle + sweep);
      const y2 = cy + r * Math.sin(angle + sweep);
      const largeArc = sweep > Math.PI ? 1 : 0;
      paths += `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${s.color}" stroke="var(--mom-surface)" stroke-width="2"><title>${escHtml(s.label)}: ${pct}%</title></path>`;
      angle += sweep;
    }
  }

  return `
    <div class="ws-pie-card">
      <svg class="ws-pie-svg" viewBox="0 0 180 180" role="img" aria-label="Responsibility Pie Chart">
        ${paths}
      </svg>
      <div class="ws-pie-legend">
        ${slices.map((s) => `
          <div class="ws-pie-legend-row ${s.isSelf ? 'is-self' : ''}">
            <span class="ws-pie-dot" style="background:${s.color}"></span>
            <span class="ws-pie-label">${escHtml(s.label)}${s.isSelf ? ' <strong>(Self)</strong>' : ''}</span>
            <span class="ws-pie-pct">${s.pct}%</span>
          </div>
        `).join('')}
        <div class="ws-pie-total ${total === 100 ? 'is-valid' : 'is-warn'}">
          <span>Total Allocated</span>
          <strong>${total}%</strong>
        </div>
      </div>
    </div>
  `;
}

export function renderWorksheetPreviewHtml(worksheet, data, meta = {}) {
  const doc = buildDocumentModel(worksheet, data, meta);

  const blocksHtml = doc.blocks.map((block) => {
    if (block.type === 'callout') {
      return `
        <div class="ws-callout ws-callout-${block.tone || 'sage'}">
          <div class="ws-callout-title">${escHtml(block.title)}</div>
          <div class="ws-callout-body">${formatTextHtml(block.body)}</div>
        </div>
      `;
    }

    if (block.type === 'table') {
      const isWide = block.headers.length >= 5;
      const isThoughtRec = worksheet.id === 'ws-9-2' && block.headers.length === 7;
      const stackedCardsHtml = isWide ? `
        <div class="ws-mobile-cards" aria-label="Compact mobile worksheet cards">
          ${block.rows.map((row, rIdx) => `
            ${block.rows.length > 1 ? `<div class="ws-mobile-entry-label">Entry ${rIdx + 1}</div>` : ''}
            ${row.map((cellLines, cIdx) => {
              const arr = Array.isArray(cellLines) ? cellLines : [String(cellLines ?? '')];
              const inner = arr.map((line) => {
                if (String(line).startsWith('[HOT THOUGHT]')) {
                  return `<div class="ws-hot-pill"><span class="ws-hot-tag">Hot Thought</span> ${escHtml(line.replace('[HOT THOUGHT]', '').trim())}</div>`;
                }
                return `<div class="ws-cell-line">${formatTextHtml(line)}</div>`;
              }).join('');
              const jumpAttr = isThoughtRec ? ` data-jump-step="${cIdx}" role="button" tabindex="0"` : '';
              return `
                <div class="ws-mobile-card ${isThoughtRec ? 'is-clickable' : ''}"${jumpAttr}>
                  <div class="ws-mobile-card-head">
                    <span>${escHtml(block.headers[cIdx])}</span>
                    ${isThoughtRec ? '<span class="ws-tap-edit">Edit ›</span>' : ''}
                  </div>
                  <div class="ws-mobile-card-body">${inner}</div>
                </div>
              `;
            }).join('')}
          `).join('')}
        </div>
      ` : '';

      return `
        ${stackedCardsHtml}
        <div class="ws-table-scroll ${isWide ? 'is-wide has-mobile-cards' : ''}">
          <table class="ws-table">
            <thead>
              <tr>
                ${block.headers.map((h, i) => `<th style="width:${block.colWidths[i]}%">${escHtml(h)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${block.rows.map((row) => `
                <tr>
                  ${row.map((cellLines) => {
                    const arr = Array.isArray(cellLines) ? cellLines : [String(cellLines ?? '')];
                    const inner = arr.map((line) => {
                      if (String(line).startsWith('[HOT THOUGHT]')) {
                        return `<div class="ws-hot-pill"><span class="ws-hot-tag">Hot Thought</span> ${escHtml(line.replace('[HOT THOUGHT]', '').trim())}</div>`;
                      }
                      return `<div class="ws-cell-line">${formatTextHtml(line)}</div>`;
                    }).join('');
                    return `<td>${inner}</td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (block.type === 'sections') {
      return `
        ${block.heading ? `<h4 class="ws-block-heading">${escHtml(block.heading)}</h4>` : ''}
        <div class="ws-sections-stack">
          ${block.items.map((item) => `
            <div class="ws-section-card">
              <div class="ws-section-label">${escHtml(item.label)}</div>
              <div class="ws-section-body">${formatTextHtml(item.body)}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (block.type === 'moodShift') {
      return `
        <div class="ws-mood-shift">
          <div class="ws-mood-shift-head">
            <h4 class="ws-block-heading">${escHtml(block.title)}</h4>
            <div class="ws-shift-legend">
              <span><i class="legend-swatch swatch-before"></i> Before</span>
              <span><i class="legend-swatch swatch-after"></i> Now</span>
            </div>
          </div>
          <div class="ws-shift-rows">
            ${block.items.map((it) => {
              const diff = it.after - it.before;
              const diffClass = diff < 0 ? 'shift-better' : diff > 0 ? 'shift-up' : 'shift-same';
              return `
                <div class="ws-shift-row">
                  <div class="ws-shift-name">${escHtml(it.name)}</div>
                  <div class="ws-shift-bars">
                    <div class="ws-bar-track"><div class="ws-bar-fill bar-before" style="width:${Math.max(0, Math.min(100, it.before))}%"></div></div>
                    <div class="ws-bar-track"><div class="ws-bar-fill bar-after" style="width:${Math.max(0, Math.min(100, it.after))}%"></div></div>
                  </div>
                  <div class="ws-shift-delta ${diffClass}">
                    ${it.before}% → ${it.after}% <span>(${diff > 0 ? '+' : ''}${diff}%)</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (block.type === 'arrowChain') {
      return `
        <div class="ws-arrow-chain">
          <h4 class="ws-block-heading">Downward Arrow Progression</h4>
          ${block.steps.map((txt, idx) => `
            <div class="ws-arrow-connector">
              <span class="ws-arrow-glyph" aria-hidden="true">↓</span>
              <span class="ws-arrow-q">${escHtml(block.question)}</span>
            </div>
            <div class="ws-section-card ws-arrow-card">
              <div class="ws-section-label">Level ${idx + 1}</div>
              <div class="ws-section-body">${formatTextHtml(txt)}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (block.type === 'ladder') {
      return `
        <div class="ws-ladder">
          <h4 class="ws-block-heading">${escHtml(block.title)}</h4>
          <div class="ws-ladder-rungs">
            ${block.items.map((it) => {
              const pct = Math.max(0, Math.min(100, it.rating || 0));
              const tone = pct >= 70 ? 'high' : pct >= 40 ? 'mid' : 'low';
              return `
                <div class="ws-ladder-rung">
                  <div class="ws-rung-num">Rung ${it.stepNumber}</div>
                  <div class="ws-rung-text">${escHtml(it.situation)}</div>
                  <div class="ws-rung-meter">
                    <div class="ws-bar-track"><div class="ws-bar-fill tone-${tone}" style="width:${pct}%"></div></div>
                    <span class="ws-rung-val tone-${tone}">${pct}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (block.type === 'pie') {
      return `
        <div class="ws-pie-section">
          <h4 class="ws-block-heading">${escHtml(block.title)}</h4>
          ${renderPieSvg(block.slices)}
        </div>
      `;
    }

    if (block.type === 'scaleTable') {
      const scoreLabels = ['0 · Not at all', '1 · Sometimes', '2 · Frequently', '3 · Most of the time'];
      return `
        <div class="ws-table-scroll">
          <table class="ws-table ws-scale-table">
            <thead>
              <tr>
                <th style="width:7%">#</th>
                <th style="width:67%">Symptom (Last Week)</th>
                <th style="width:26%">Rating (0–3)</th>
              </tr>
            </thead>
            <tbody>
              ${block.items.map((it) => `
                <tr>
                  <td class="num-cell">${it.index}</td>
                  <td>${escHtml(it.text)}</td>
                  <td class="rating-cell">${it.score !== null ? `<span class="score-chip score-${it.score}">${scoreLabels[it.score]}</span>` : '<span class="muted-text">Not rated</span>'}</td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td></td>
                <td><strong>TOTAL SCORE</strong></td>
                <td><strong>${block.total} / ${block.maxScore}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }

    return '';
  }).join('');

  const extraTopVisual = worksheet.id === 'ws-2-1' ? renderFivePartSvg(data) : '';

  return `
    <article class="worksheet-sheet ${doc.orientation === 'landscape' ? 'sheet-landscape' : 'sheet-portrait'}">
      <header class="ws-sheet-header">
        <div>
          <div class="ws-sheet-kicker">${escHtml(doc.code)} · ${escHtml(doc.chapterRef)}</div>
          <h3 class="ws-sheet-title">${escHtml(doc.title)}</h3>
          ${doc.sessionTitle && doc.sessionTitle !== doc.title ? `<div class="ws-sheet-session">Session: ${escHtml(doc.sessionTitle)}</div>` : ''}
        </div>
        <div class="ws-sheet-meta">
          <div class="ws-sheet-book">Mind Over Mood (2nd Ed.)</div>
          <div class="ws-sheet-date">${escHtml(doc.date)}</div>
          <span class="ws-orient-pill">${doc.orientation === 'landscape' ? 'Landscape Export' : 'Portrait Export'}</span>
        </div>
      </header>
      ${extraTopVisual}
      <div class="ws-sheet-body">
        ${blocksHtml}
      </div>
      <footer class="ws-sheet-footer">
        ${escHtml(doc.attribution)}
      </footer>
    </article>
  `;
}

// Local Progress & Score Trends Panel (implements Worksheets 13.2 & 14.2 + Thought Record shift stats)
function renderSparklineSvg(points, maxScore, color) {
  if (!points.length) return '';
  const w = 260;
  const h = 76;
  const padX = 16;
  const padY = 12;
  const usableW = w - padX * 2;
  const usableH = h - padY * 2;

  const coords = points.map((pt, i) => {
    const x = points.length === 1 ? w / 2 : padX + (i / (points.length - 1)) * usableW;
    const y = padY + (1 - Math.min(maxScore, Math.max(0, pt.score)) / maxScore) * usableH;
    return { x, y, ...pt };
  });

  const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  return `
    <svg class="trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Score history chart">
      <line x1="${padX}" y1="${padY}" x2="${w - padX}" y2="${padY}" stroke="var(--mom-border-subtle)" stroke-dasharray="3 3"/>
      <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="var(--mom-border)"/>
      ${coords.length > 1 ? `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${coords.map((c) => `
        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="${color}" stroke="var(--mom-surface)" stroke-width="1.5">
          <title>${escHtml(c.dateLabel)}: ${c.score} / ${maxScore}</title>
        </circle>
      `).join('')}
    </svg>
  `;
}

export function renderProgressInsightsHtml(sessions = []) {
  if (!sessions.length) return '';

  const chronological = [...sessions].sort((a, b) => new Date(a.updatedAt || 0) - new Date(b.updatedAt || 0));

  const sumScores = (obj) => Object.values(obj || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const shortDate = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const depPoints = chronological
    .filter((s) => s.worksheetId === 'ws-13-1' && s.data && Object.keys(s.data.scores || {}).length > 0)
    .map((s) => ({ score: sumScores(s.data.scores), dateLabel: shortDate(s.updatedAt) }));

  const anxPoints = chronological
    .filter((s) => s.worksheetId === 'ws-14-1' && s.data && Object.keys(s.data.scores || {}).length > 0)
    .map((s) => ({ score: sumScores(s.data.scores), dateLabel: shortDate(s.updatedAt) }));

  // Compute average Thought Record mood reduction across saved Thought Records
  let shiftDrops = [];
  for (const s of chronological) {
    if (s.worksheetId === 'ws-9-2' && Array.isArray(s.data?.moods) && Array.isArray(s.data?.moods_after)) {
      for (const m of s.data.moods) {
        const after = s.data.moods_after.find((a) => a.id === m.id || a.name?.toLowerCase() === m.name?.toLowerCase());
        if (after && typeof m.rating === 'number' && typeof after.rating === 'number') {
          shiftDrops.push(m.rating - after.rating);
        }
      }
    }
  }
  const avgDrop = shiftDrops.length ? Math.round(shiftDrops.reduce((a, b) => a + b, 0) / shiftDrops.length) : null;

  if (!depPoints.length && !anxPoints.length && avgDrop === null) return '';

  return `
    <section class="progress-insights-panel" aria-label="Local mood and symptom trends">
      <div class="progress-insights-head">
        <h3>Local Progress & Score Trends</h3>
        <span class="muted-text">Computed strictly on your device (Worksheets 13.2 & 14.2)</span>
      </div>
      <div class="progress-cards-grid">
        ${avgDrop !== null ? `
          <div class="progress-stat-card">
            <div class="ps-kicker">Thought Records · Avg. Mood Shift</div>
            <div class="ps-big ${avgDrop > 0 ? 'is-good' : ''}">${avgDrop > 0 ? `−${avgDrop}%` : `${Math.abs(avgDrop)}%`}</div>
            <div class="ps-sub">${avgDrop > 0 ? 'Average distress reduction' : 'Average mood intensity change'} across ${shiftDrops.length} re-rated mood${shiftDrops.length === 1 ? '' : 's'}.</div>
          </div>
        ` : ''}
        ${depPoints.length ? `
          <div class="progress-stat-card">
            <div class="ps-kicker">Worksheet 13.2 · Depression Scores (0–57)</div>
            <div class="ps-row">
              <strong>Latest: ${depPoints[depPoints.length - 1].score} / 57</strong>
              <span class="muted-text">${depPoints.length} check-in${depPoints.length === 1 ? '' : 's'}</span>
            </div>
            ${renderSparklineSvg(depPoints, 57, 'var(--mom-accent)')}
          </div>
        ` : ''}
        ${anxPoints.length ? `
          <div class="progress-stat-card">
            <div class="ps-kicker">Worksheet 14.2 · Anxiety Scores (0–72)</div>
            <div class="ps-row">
              <strong>Latest: ${anxPoints[anxPoints.length - 1].score} / 72</strong>
              <span class="muted-text">${anxPoints.length} check-in${anxPoints.length === 1 ? '' : 's'}</span>
            </div>
            ${renderSparklineSvg(anxPoints, 72, 'var(--mom-warm)')}
          </div>
        ` : ''}
      </div>
    </section>
  `;
}

