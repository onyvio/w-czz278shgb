// Zero-dependency pure-JS PDF 1.4 generator
// Supports Portrait & Landscape US Letter, accurate Helvetica AFM metrics, WinAnsi encoding,
// multi-page pagination with repeating table headers, callouts, mood bars, Fear Ladder bars,
// and a real vector Responsibility Pie Chart!

// Helvetica standard glyph widths (1/1000 em) for WinAnsi chars 32..126
const HELV_WIDTHS = {
  32:278,33:278,34:355,35:556,36:556,37:889,38:667,39:191,40:333,41:333,42:389,43:584,44:278,45:333,46:278,47:278,
  48:556,49:556,50:556,51:556,52:556,53:556,54:556,55:556,56:556,57:556,58:278,59:278,60:584,61:584,62:584,63:556,
  64:1015,65:667,66:667,67:722,68:722,69:667,70:611,71:778,72:722,73:278,74:500,75:667,76:556,77:833,78:722,79:778,
  80:667,81:778,82:722,83:667,84:611,85:722,86:667,87:944,88:667,89:667,90:611,91:278,92:278,93:278,94:469,95:556,
  96:333,97:556,98:556,99:500,100:556,101:556,102:278,103:556,104:556,105:222,106:222,107:500,108:222,109:833,110:556,111:556,
  112:556,113:556,114:333,115:500,116:278,117:556,118:500,119:722,120:500,121:500,122:500,123:334,124:260,125:334,126:584
};

// Map Unicode punctuation into WinAnsi byte codes (0x80-0xFF) or safe ASCII fallbacks
const WINANSI_MAP = {
  '\u2018': 0x91, // ‘
  '\u2019': 0x92, // ’
  '\u201C': 0x93, // “
  '\u201D': 0x94, // ”
  '\u2022': 0x95, // •
  '\u2013': 0x96, // –
  '\u2014': 0x97, // —
  '\u2026': 0x85, // …
  '\u00A0': 0x20  // nbsp
};

function toWinAnsiBytes(str) {
  const s = String(str ?? '')
    .replace(/\u2605/g, '*')      // ★
    .replace(/\u2192/g, '->')     // →
    .replace(/\u2193/g, 'v')      // ↓
    .replace(/\u2265/g, '>=')     // ≥
    .replace(/\u2264/g, '<=')     // ≤
    .replace(/\u00D7/g, 'x')      // ×
    .replace(/[\r\t]/g, ' ');
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const cp = s.charCodeAt(i);
    if (WINANSI_MAP[ch] !== undefined) {
      out.push(WINANSI_MAP[ch]);
    } else if (cp >= 32 && cp <= 126) {
      out.push(cp);
    } else if (cp >= 160 && cp <= 255) {
      out.push(cp);
    } else {
      out.push(0x3F); // '?'
    }
  }
  return out;
}

function pdfLiteralString(str) {
  const bytes = toWinAnsiBytes(str);
  let out = '(';
  for (const b of bytes) {
    if (b === 0x28 || b === 0x29 || b === 0x5C) {
      out += '\\' + String.fromCharCode(b);
    } else if (b >= 32 && b <= 126) {
      out += String.fromCharCode(b);
    } else {
      out += '\\' + b.toString(8).padStart(3, '0');
    }
  }
  out += ')';
  return out;
}

function measureText(str, fontSize, isBold = false) {
  const bytes = toWinAnsiBytes(str);
  let units = 0;
  for (const b of bytes) {
    if (b === 0x95) units += 350;      // bullet
    else if (b === 0x97) units += 1000; // em-dash
    else if (b === 0x96) units += 556;  // en-dash
    else if (b === 0x85) units += 1000; // ellipsis
    else if (b === 0x91 || b === 0x92) units += 222;
    else if (b === 0x93 || b === 0x94) units += 333;
    else units += HELV_WIDTHS[b] || 556;
  }
  const boldFactor = isBold ? 1.04 : 1.0;
  return (units / 1000) * fontSize * boldFactor;
}

function wrapLines(text, maxWidth, fontSize, isBold = false) {
  const rawParas = String(text ?? '').split('\n');
  const wrapped = [];
  for (const para of rawParas) {
    const trimmed = para.trimEnd();
    if (!trimmed) {
      wrapped.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measureText(candidate, fontSize, isBold) <= maxWidth) {
        line = candidate;
      } else {
        if (line) wrapped.push(line);
        // Break overly long single word cleanly
        if (measureText(word, fontSize, isBold) > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (measureText(chunk + ch, fontSize, isBold) > maxWidth && chunk) {
              wrapped.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          line = chunk;
        } else {
          line = word;
        }
      }
    }
    if (line) wrapped.push(line);
  }
  return wrapped.length ? wrapped : [''];
}

function hexToRgb01(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
}

class PdfBuilder {
  constructor(orientation = 'portrait') {
    this.isLandscape = orientation === 'landscape';
    this.pageW = this.isLandscape ? 792 : 612;
    this.pageH = this.isLandscape ? 612 : 792;
    this.marginX = 36;
    this.marginTop = 36;
    this.marginBottom = 42;
    this.contentW = this.pageW - this.marginX * 2;
    this.pages = [];
    this.cur = [];
    this.y = this.pageH - this.marginTop;
    this.attribution = '';
    this.headerTitle = '';
    this.headerCode = '';
    this.newPage(true);
  }

  newPage(isFirst = false) {
    if (this.cur.length > 0) {
      this.pages.push(this.cur);
    }
    this.cur = [];
    this.y = this.pageH - this.marginTop;
    if (!isFirst && this.headerTitle) {
      // Compact continuation header
      this.drawText(`${this.headerCode} — ${this.headerTitle} (continued)`, this.marginX, this.y - 10, { font: 'F2', size: 8.5, color: '#5C6670' });
      this.drawLine(this.marginX, this.y - 16, this.pageW - this.marginX, this.y - 16, '#DDD7CB', 0.7);
      this.y -= 28;
    }
  }

  ensureSpace(neededHeight) {
    if (this.y - neededHeight < this.marginBottom) {
      this.newPage(false);
      return true;
    }
    return false;
  }

  fillRect(x, yBottom, w, h, hexColor) {
    this.cur.push(`q ${hexToRgb01(hexColor)} rg ${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f Q`);
  }

  strokeRect(x, yBottom, w, h, hexColor, lineWidth = 0.6) {
    this.cur.push(`q ${hexToRgb01(hexColor)} RG ${lineWidth.toFixed(2)} w ${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S Q`);
  }

  drawLine(x1, y1, x2, y2, hexColor, lineWidth = 0.7) {
    this.cur.push(`q ${hexToRgb01(hexColor)} RG ${lineWidth.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`);
  }

  drawText(text, x, yBaseline, opts = {}) {
    const font = opts.font || 'F1';
    const size = opts.size || 9.5;
    const color = opts.color || '#1F2933';
    this.cur.push(`q BT /${font} ${size.toFixed(1)} Tf ${hexToRgb01(color)} rg ${x.toFixed(2)} ${yBaseline.toFixed(2)} Td ${pdfLiteralString(text)} Tj ET Q`);
  }

  drawRightText(text, xRight, yBaseline, opts = {}) {
    const isBold = opts.font === 'F2';
    const w = measureText(text, opts.size || 9.5, isBold);
    this.drawText(text, xRight - w, yBaseline, opts);
  }

  drawPieWedge(cx, cy, r, startRad, endRad, hexColor) {
    const steps = Math.max(8, Math.ceil(Math.abs(endRad - startRad) * 24));
    const cmds = [`q ${hexToRgb01(hexColor)} rg 1 1 1 RG 1.2 w ${cx.toFixed(2)} ${cy.toFixed(2)} m`];
    for (let i = 0; i <= steps; i++) {
      const a = startRad + (endRad - startRad) * (i / steps);
      const px = cx + r * Math.cos(a);
      const py = cy + r * Math.sin(a);
      cmds.push(`${px.toFixed(2)} ${py.toFixed(2)} l`);
    }
    cmds.push('h B Q');
    this.cur.push(cmds.join(' '));
  }

  drawHeader(docModel) {
    this.headerCode = docModel.code;
    this.headerTitle = docModel.title;
    this.attribution = docModel.attribution;

    const bannerH = docModel.sessionTitle && docModel.sessionTitle !== docModel.title ? 66 : 54;
    const topY = this.y;
    const botY = topY - bannerH;

    // Warm paper header tint + Sage bottom accent bar
    this.fillRect(this.marginX, botY, this.contentW, bannerH, '#F4F1EA');
    this.fillRect(this.marginX, botY, this.contentW, 2.5, '#2D6A5B');

    this.drawText(`${docModel.code.toUpperCase()}  •  ${docModel.chapterRef}`, this.marginX + 12, topY - 16, { font: 'F2', size: 8.5, color: '#2D6A5B' });
    this.drawText(docModel.title, this.marginX + 12, topY - 35, { font: 'F2', size: 15, color: '#1F2933' });
    if (docModel.sessionTitle && docModel.sessionTitle !== docModel.title) {
      this.drawText(`Session: ${docModel.sessionTitle}`, this.marginX + 12, topY - 51, { font: 'F3', size: 9, color: '#5C6670' });
    }

    this.drawRightText('MIND OVER MOOD (2nd Ed.)', this.pageW - this.marginX - 12, topY - 16, { font: 'F2', size: 8, color: '#5C6670' });
    this.drawRightText(`Date: ${docModel.date}`, this.pageW - this.marginX - 12, topY - 33, { font: 'F1', size: 9, color: '#1F2933' });

    this.y = botY - 14;
  }

  drawCallout(block) {
    const palette = {
      warm: { fill: '#FBF0EB', accent: '#B85D3B', titleColor: '#944426' },
      moss: { fill: '#EAF5EE', accent: '#2E7D4F', titleColor: '#1F5E39' },
      sage: { fill: '#E9F2EE', accent: '#2D6A5B', titleColor: '#225347' }
    }[block.tone] || { fill: '#E9F2EE', accent: '#2D6A5B', titleColor: '#225347' };

    const fontSize = 9.5;
    const lineH = 13;
    const padX = 14;
    const padY = 9;
    const lines = wrapLines(block.body, this.contentW - padX * 2 - 4, fontSize, false);
    const boxH = padY * 2 + 14 + lines.length * lineH;

    this.ensureSpace(boxH + 10);
    const botY = this.y - boxH;

    this.fillRect(this.marginX, botY, this.contentW, boxH, palette.fill);
    this.strokeRect(this.marginX, botY, this.contentW, boxH, '#DDD7CB', 0.5);
    this.fillRect(this.marginX, botY, 3.5, boxH, palette.accent);

    this.drawText(block.title, this.marginX + padX, this.y - padY - 9, { font: 'F2', size: 9.5, color: palette.titleColor });
    let ty = this.y - padY - 23;
    for (const line of lines) {
      this.drawText(line, this.marginX + padX, ty, { font: 'F1', size: fontSize, color: '#1F2933' });
      ty -= lineH;
    }

    this.y = botY - 10;
  }

  drawSectionCard(label, body) {
    const fontSize = 9.5;
    const lineH = 13;
    const padX = 10;
    const headerH = 20;
    const labelLines = wrapLines(label, this.contentW - padX * 2, 9, true);
    const realHeaderH = Math.max(headerH, labelLines.length * 12 + 8);
    const bodyLines = wrapLines(body, this.contentW - padX * 2, fontSize, false);
    const bodyH = Math.max(24, bodyLines.length * lineH + 14);
    const totalH = realHeaderH + bodyH;

    if (totalH <= (this.pageH - this.marginTop - this.marginBottom - 30)) {
      this.ensureSpace(totalH + 8);
    } else {
      this.ensureSpace(realHeaderH + 40);
    }

    // Header bar
    const hdrBot = this.y - realHeaderH;
    this.fillRect(this.marginX, hdrBot, this.contentW, realHeaderH, '#F4F1EA');
    this.strokeRect(this.marginX, hdrBot, this.contentW, realHeaderH, '#D6D0C4', 0.5);
    let ly = this.y - 13;
    for (const ll of labelLines) {
      this.drawText(ll, this.marginX + padX, ly, { font: 'F2', size: 9, color: '#2D6A5B' });
      ly -= 12;
    }
    this.y = hdrBot;

    // Stream body lines with safe pagination if huge
    let idx = 0;
    while (idx < bodyLines.length) {
      const avail = this.y - this.marginBottom - 14;
      const maxLinesHere = Math.max(1, Math.floor(avail / lineH));
      const slice = bodyLines.slice(idx, idx + maxLinesHere);
      const sliceH = Math.max(22, slice.length * lineH + 12);
      const bot = this.y - sliceH;
      this.fillRect(this.marginX, bot, this.contentW, sliceH, '#FFFFFF');
      this.strokeRect(this.marginX, bot, this.contentW, sliceH, '#D6D0C4', 0.5);
      let ty = this.y - 15;
      for (const line of slice) {
        this.drawText(line, this.marginX + padX, ty, { font: 'F1', size: fontSize, color: '#1F2933' });
        ty -= lineH;
      }
      this.y = bot;
      idx += slice.length;
      if (idx < bodyLines.length) {
        this.newPage(false);
      }
    }
    this.y -= 9;
  }

  drawTable(headers, rows, colWidthPcts, fontSize = 8.5) {
    const colWidths = colWidthPcts.map((p) => (p / 100) * this.contentW);
    const padX = 6;
    const padY = 6;
    const lineH = fontSize + 3.2;

    const wrappedHeaders = headers.map((h, i) => wrapLines(h, colWidths[i] - padX * 2, fontSize, true));
    const maxHdrLines = Math.max(...wrappedHeaders.map((l) => l.length));
    const hdrH = maxHdrLines * lineH + padY * 2;

    const renderHeaderRow = () => {
      const botY = this.y - hdrH;
      let cx = this.marginX;
      for (let i = 0; i < headers.length; i++) {
        this.fillRect(cx, botY, colWidths[i], hdrH, '#2D6A5B');
        this.strokeRect(cx, botY, colWidths[i], hdrH, '#225347', 0.5);
        let ty = this.y - padY - fontSize + 1;
        for (const hl of wrappedHeaders[i]) {
          this.drawText(hl, cx + padX, ty, { font: 'F2', size: fontSize, color: '#FFFFFF' });
          ty -= lineH;
        }
        cx += colWidths[i];
      }
      this.y = botY;
    };

    this.ensureSpace(hdrH + 36);
    renderHeaderRow();

    rows.forEach((row, rIdx) => {
      // Pre-wrap every cell into styled line descriptors
      const cellEntries = row.map((cellLines, cIdx) => {
        const arr = Array.isArray(cellLines) ? cellLines : [String(cellLines ?? '')];
        const out = [];
        for (const raw of arr) {
          const isHot = String(raw).startsWith('[HOT THOUGHT]');
          const cleanText = isHot ? 'HOT THOUGHT: ' + raw.replace('[HOT THOUGHT]', '').trim() : raw;
          const wrapped = wrapLines(cleanText, colWidths[cIdx] - padX * 2, fontSize, isHot);
          wrapped.forEach((wLine) => out.push({ text: wLine, isHot }));
          out.push({ spacer: true });
        }
        if (out.length && out[out.length - 1].spacer) out.pop();
        return out.length ? out : [{ text: '', isHot: false }];
      });

      const lineCount = (entries) => entries.reduce((acc, e) => acc + (e.spacer ? 0.35 : 1), 0);
      const maxUnits = Math.max(...cellEntries.map(lineCount));
      const rowH = Math.max(26, maxUnits * lineH + padY * 2);

      // If single row fits on a clean page, move it cleanly; if larger than a page, slice chunks across pages
      const availNow = this.y - this.marginBottom;
      if (rowH <= availNow) {
        this._drawRowBox(cellEntries, colWidths, rowH, padX, padY, lineH, fontSize, rIdx % 2 === 1 ? '#FAF8F4' : '#FFFFFF');
      } else if (rowH <= (this.pageH - this.marginTop - this.marginBottom - hdrH - 32)) {
        this.newPage(false);
        renderHeaderRow();
        this._drawRowBox(cellEntries, colWidths, rowH, padX, padY, lineH, fontSize, rIdx % 2 === 1 ? '#FAF8F4' : '#FFFFFF');
      } else {
        // Multi-page tall row (e.g., very thorough Thought Record!)
        const cursors = cellEntries.map(() => 0);
        let remaining = true;
        while (remaining) {
          let avail = this.y - this.marginBottom;
          if (avail < 48) {
            this.newPage(false);
            renderHeaderRow();
            avail = this.y - this.marginBottom;
          }
          const maxChunkLines = Math.max(2, Math.floor((avail - padY * 2) / lineH));
          const sliceCells = cellEntries.map((entries, ci) => {
            const start = cursors[ci];
            const chunk = [];
            let used = 0;
            let k = start;
            while (k < entries.length) {
              const cost = entries[k].spacer ? 0.35 : 1;
              if (used + cost > maxChunkLines && chunk.length > 0) break;
              chunk.push(entries[k]);
              used += cost;
              k++;
            }
            cursors[ci] = k;
            return chunk;
          });
          const maxSliceUnits = Math.max(1, ...sliceCells.map(lineCount));
          const sliceH = Math.max(24, maxSliceUnits * lineH + padY * 2);
          this._drawRowBox(sliceCells, colWidths, sliceH, padX, padY, lineH, fontSize, rIdx % 2 === 1 ? '#FAF8F4' : '#FFFFFF');
          remaining = cellEntries.some((entries, ci) => cursors[ci] < entries.length);
          if (remaining) {
            this.newPage(false);
            renderHeaderRow();
          }
        }
      }
    });

    this.y -= 10;
  }

  _drawRowBox(cellEntries, colWidths, rowH, padX, padY, lineH, fontSize, bgHex) {
    const botY = this.y - rowH;
    let cx = this.marginX;
    for (let i = 0; i < colWidths.length; i++) {
      this.fillRect(cx, botY, colWidths[i], rowH, bgHex);
      this.strokeRect(cx, botY, colWidths[i], rowH, '#C9C2B6', 0.5);
      let ty = this.y - padY - fontSize + 1;
      for (const entry of cellEntries[i]) {
        if (entry.spacer) {
          ty -= lineH * 0.35;
          continue;
        }
        if (entry.isHot) {
          this.fillRect(cx + 2, ty - 2.5, colWidths[i] - 4, lineH, '#FBF0EB');
          this.drawText(entry.text, cx + padX, ty, { font: 'F2', size: fontSize, color: '#944426' });
        } else {
          this.drawText(entry.text, cx + padX, ty, { font: 'F1', size: fontSize, color: '#1F2933' });
        }
        ty -= lineH;
      }
      cx += colWidths[i];
    }
    this.y = botY;
  }

  drawMoodShift(block) {
    const rowH = 22;
    const totalH = 26 + block.items.length * rowH + 10;
    this.ensureSpace(totalH);

    this.drawText(block.title, this.marginX, this.y - 10, { font: 'F2', size: 10, color: '#2D6A5B' });
    // Mini color key on right
    const keyX = this.pageW - this.marginX - 110;
    this.fillRect(keyX, this.y - 10, 8, 5, '#C48B6E');
    this.drawText('Before', keyX + 12, this.y - 10, { font: 'F1', size: 8, color: '#5C6670' });
    this.fillRect(keyX + 54, this.y - 10, 8, 5, '#2D6A5B');
    this.drawText('Now', keyX + 66, this.y - 10, { font: 'F1', size: 8, color: '#5C6670' });
    this.y -= 20;

    const barMaxW = Math.min(260, this.contentW * 0.44);
    const barX = this.marginX + 125;

    for (const it of block.items) {
      const botY = this.y - rowH;
      this.fillRect(this.marginX, botY + 2, this.contentW, rowH - 3, '#FAF8F4');
      this.strokeRect(this.marginX, botY + 2, this.contentW, rowH - 3, '#E5DFD3', 0.4);

      this.drawText(it.name, this.marginX + 8, botY + 8, { font: 'F2', size: 9, color: '#1F2933' });

      // Before track + fill
      this.fillRect(barX, botY + 11, barMaxW, 4.5, '#E6E1D8');
      this.fillRect(barX, botY + 11, (Math.max(0, Math.min(100, it.before)) / 100) * barMaxW, 4.5, '#C48B6E');

      // After track + fill
      this.fillRect(barX, botY + 4.5, barMaxW, 4.5, '#E6E1D8');
      this.fillRect(barX, botY + 4.5, (Math.max(0, Math.min(100, it.after)) / 100) * barMaxW, 4.5, '#2D6A5B');

      const diff = it.after - it.before;
      const summary = `${it.before}% -> ${it.after}% (${diff > 0 ? '+' : ''}${diff}%)`;
      this.drawRightText(summary, this.pageW - this.marginX - 8, botY + 8, {
        font: 'F2',
        size: 8.5,
        color: diff < 0 ? '#2E7D4F' : '#5C6670'
      });

      this.y = botY;
    }
    this.y -= 10;
  }

  drawFearLadder(block) {
    this.ensureSpace(40);
    this.drawText(block.title, this.marginX, this.y - 10, { font: 'F2', size: 10.5, color: '#2D6A5B' });
    this.y -= 22;

    const barW = 120;
    for (const item of block.items) {
      const sitLines = wrapLines(item.situation, this.contentW - 60 - barW - 44, 9.2, false);
      const rowH = Math.max(26, sitLines.length * 12 + 12);
      this.ensureSpace(rowH + 6);

      const botY = this.y - rowH;
      this.fillRect(this.marginX, botY, this.contentW, rowH, '#FFFFFF');
      this.strokeRect(this.marginX, botY, this.contentW, rowH, '#D6D0C4', 0.6);

      // Step badge
      this.fillRect(this.marginX, botY, 44, rowH, '#E9F2EE');
      this.drawText(`#${item.stepNumber}`, this.marginX + 13, botY + rowH / 2 - 3, { font: 'F2', size: 9.5, color: '#2D6A5B' });

      // Situation text
      let ty = this.y - 14;
      for (const l of sitLines) {
        this.drawText(l, this.marginX + 54, ty, { font: 'F1', size: 9.2, color: '#1F2933' });
        ty -= 12;
      }

      // Rating bar
      const rx = this.pageW - this.marginX - barW - 38;
      const midY = botY + rowH / 2 - 3.5;
      const pct = Math.max(0, Math.min(100, item.rating));
      const barColor = pct >= 70 ? '#B85D3B' : pct >= 40 ? '#C48B28' : '#2D6A5B';
      this.fillRect(rx, midY, barW, 7, '#EAE5DC');
      this.fillRect(rx, midY, (pct / 100) * barW, 7, barColor);
      this.drawRightText(`${pct}`, this.pageW - this.marginX - 8, midY + 0.5, { font: 'F2', size: 9, color: barColor });

      this.y = botY - 4;
    }
    this.y -= 8;
  }

  drawResponsibilityPie(block) {
    const slices = block.slices || [];
    const total = slices.reduce((a, b) => a + (Number(b.pct) || 0), 0);
    const chartH = Math.max(165, slices.length * 22 + 30);
    this.ensureSpace(chartH + 30);

    this.drawText(block.title, this.marginX, this.y - 10, { font: 'F2', size: 10.5, color: '#2D6A5B' });
    this.y -= 22;

    const topY = this.y;
    const botY = topY - chartH;
    this.fillRect(this.marginX, botY, this.contentW, chartH, '#FAF8F4');
    this.strokeRect(this.marginX, botY, this.contentW, chartH, '#DDD7CB', 0.6);

    // Draw vector pie chart on left side
    const r = 64;
    const cx = this.marginX + 86;
    const cy = topY - chartH / 2;

    if (total > 0) {
      let angle = Math.PI / 2; // Start at 12 o'clock
      for (const s of slices) {
        if (!s.pct || s.pct <= 0) continue;
        const sweep = (s.pct / total) * Math.PI * 2;
        this.drawPieWedge(cx, cy, r, angle, angle - sweep, s.color || '#2D6A5B');
        angle -= sweep;
      }
      if (total < 100) {
        // Draw unallocated remainder if total < 100
        // (Actually normalized to total above so wedges cleanly form circle; show total badge in legend)
      }
    } else {
      this.drawPieWedge(cx, cy, r, 0, Math.PI * 2, '#DDD7CB');
      this.drawText('No %', cx - 12, cy - 3, { font: 'F2', size: 9, color: '#5C6670' });
    }

    // Legend on right side
    const lx = this.marginX + 178;
    const maxLabelW = this.contentW - 236;
    let ly = topY - 22;
    for (const s of slices) {
      this.fillRect(lx, ly - 1, 9, 9, s.color || '#2D6A5B');
      const lbl = s.isSelf ? `${s.label} (Self)` : s.label;
      const lines = wrapLines(lbl, maxLabelW, 9, s.isSelf);
      this.drawText(lines[0], lx + 15, ly, { font: s.isSelf ? 'F2' : 'F1', size: 9, color: s.isSelf ? '#944426' : '#1F2933' });
      this.drawRightText(`${s.pct}%`, this.pageW - this.marginX - 12, ly, { font: 'F2', size: 9, color: s.isSelf ? '#944426' : '#2D6A5B' });
      if (lines[1]) {
        ly -= 11;
        this.drawText(lines[1], lx + 15, ly, { font: 'F1', size: 8.5, color: '#5C6670' });
      }
      ly -= 18;
    }
    this.drawLine(lx, ly + 8, this.pageW - this.marginX - 12, ly + 8, '#DDD7CB', 0.5);
    this.drawText('Total Allocated', lx, ly - 5, { font: 'F2', size: 8.8, color: '#5C6670' });
    this.drawRightText(`${total}%`, this.pageW - this.marginX - 12, ly - 5, { font: 'F2', size: 9, color: total === 100 ? '#2E7D4F' : '#B85D3B' });

    this.y = botY - 12;
  }

  drawArrowChain(block) {
    this.ensureSpace(30);
    this.drawText('Downward Arrow Exploration', this.marginX, this.y - 10, { font: 'F2', size: 10.5, color: '#2D6A5B' });
    this.y -= 20;

    block.steps.forEach((stepText, idx) => {
      this.ensureSpace(54);
      // Downward arrow + question
      const midX = this.pageW / 2;
      this.drawLine(midX, this.y, midX, this.y - 12, '#2D6A5B', 1.2);
      this.drawText(`v  ${block.question}`, this.marginX + 12, this.y - 22, { font: 'F3', size: 8.8, color: '#5C6670' });
      this.y -= 28;
      this.drawSectionCard(`Level ${idx + 1}`, stepText);
    });
  }

  drawScaleTable(block) {
    const scoreLabels = ['0 — Not at all', '1 — Sometimes', '2 — Frequently', '3 — Most of the time'];
    const rows = block.items.map((it) => [
      [String(it.index)],
      [it.text],
      [it.score !== null ? scoreLabels[it.score] : 'Not rated']
    ]);
    rows.push([[''], ['TOTAL SCORE'], [`${block.total} / ${block.maxScore}`]]);
    this.drawTable(['#', 'Symptom Over the Last Week', 'Rating (0–3)'], rows, [7, 67, 26], 8.8);
  }

  buildBytes() {
    if (this.cur.length > 0) {
      this.pages.push(this.cur);
      this.cur = [];
    }

    // Add page footers to every page
    const totalPages = this.pages.length;
    this.pages.forEach((cmds, idx) => {
      const footerY = 22;
      cmds.push(`q ${hexToRgb01('#DDD7CB')} RG 0.6 w ${this.marginX} ${footerY + 10} m ${this.pageW - this.marginX} ${footerY + 10} l S Q`);
      cmds.push(`q BT /F3 7.8 Tf ${hexToRgb01('#6E7781')} rg ${this.marginX} ${footerY} Td ${pdfLiteralString(this.attribution)} Tj ET Q`);
      const pgLabel = `Page ${idx + 1} of ${totalPages}`;
      const w = measureText(pgLabel, 8, false);
      cmds.push(`q BT /F1 8.0 Tf ${hexToRgb01('#5C6670')} rg ${(this.pageW - this.marginX - w).toFixed(2)} ${footerY} Td ${pdfLiteralString(pgLabel)} Tj ET Q`);
    });

    // Assemble PDF objects:
    // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Helvetica-Oblique
    // Then pairs of (Page obj, Content stream obj)
    const objects = [];
    const addObj = (str) => {
      objects.push(str);
      return objects.length;
    };

    addObj(''); // placeholder 1: Catalog
    addObj(''); // placeholder 2: Pages
    addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); // 3: F1
    addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'); // 4: F2
    addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>'); // 5: F3

    const pageIds = [];
    for (const cmds of this.pages) {
      const streamStr = cmds.join('\n') + '\n';
      const contentId = addObj(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}endstream`);
      const pageId = addObj(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.pageW} ${this.pageH}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`
      );
      pageIds.push(pageId);
    }

    objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
    objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    // Serialize using pure 1-byte Latin-1 encoding for exact PDF xref byte offsets
    const chunks = [];
    let byteOffset = 0;
    const pushAscii = (s) => {
      const arr = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i) & 0xFF;
      chunks.push(arr);
      byteOffset += arr.length;
    };

    pushAscii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
      offsets.push(byteOffset);
      pushAscii(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
    }

    const xrefOffset = byteOffset;
    pushAscii(`xref\n0 ${objects.length + 1}\n`);
    pushAscii('0000000000 65535 f \n');
    for (let i = 1; i <= objects.length; i++) {
      pushAscii(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushAscii(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

    const result = new Uint8Array(byteOffset);
    let pos = 0;
    for (const c of chunks) {
      result.set(c, pos);
      pos += c.length;
    }
    return result;
  }
}

export function generatePdfBytes(docModel) {
  const pdf = new PdfBuilder(docModel.orientation || 'portrait');
  pdf.drawHeader(docModel);

  for (const block of docModel.blocks) {
    if (block.type === 'callout') {
      pdf.drawCallout(block);
    } else if (block.type === 'table') {
      const fSize = block.headers.length >= 6 ? 8.2 : 9;
      pdf.drawTable(block.headers, block.rows, block.colWidths, fSize);
    } else if (block.type === 'sections') {
      if (block.heading) {
        pdf.ensureSpace(26);
        pdf.drawText(block.heading, pdf.marginX, pdf.y - 10, { font: 'F2', size: 11, color: '#1F2933' });
        pdf.y -= 20;
      }
      for (const item of block.items) {
        pdf.drawSectionCard(item.label, item.body);
      }
    } else if (block.type === 'moodShift') {
      pdf.drawMoodShift(block);
    } else if (block.type === 'ladder') {
      pdf.drawFearLadder(block);
    } else if (block.type === 'pie') {
      pdf.drawResponsibilityPie(block);
    } else if (block.type === 'arrowChain') {
      pdf.drawArrowChain(block);
    } else if (block.type === 'scaleTable') {
      pdf.drawScaleTable(block);
    }
  }

  return pdf.buildBytes();
}
