// Zero-dependency pure-JS Office Open XML (.docx) generator
// Produces standards-compliant Word documents (Portrait & Landscape) with zero external CDNs.

const encoder = new TextEncoder();

function escapeXml(str) {
  return String(str ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// --- CRC32 & Minimal Standards-Compliant ZIP Writer (STORE, UTF-8) ---
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function buildZip(files) {
  // files: Array<{ name: string, content: string | Uint8Array }>
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  const now = new Date();
  const dosTime = ((now.getHours() & 0x1F) << 11) | ((now.getMinutes() & 0x3F) << 5) | ((now.getSeconds() >> 1) & 0x1F);
  const dosDate = (((Math.max(now.getFullYear(), 1980) - 1980) & 0x7F) << 9) | (((now.getMonth() + 1) & 0x0F) << 5) | (now.getDate() & 0x1F);

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = typeof file.content === 'string' ? encoder.encode(file.content) : file.content;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local File Header (30 bytes + name)
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034B50, true); // signature
    lv.setUint16(4, 20, true);         // version needed 2.0
    lv.setUint16(6, 0x0800, true);     // UTF-8 filename flag
    lv.setUint16(8, 0, true);          // method 0 = STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localChunks.push(lh, dataBytes);

    // Central Directory Header (46 bytes + name)
    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014B50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);

    centralChunks.push(ch);
    offset += lh.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const c of centralChunks) centralSize += c.length;

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054B50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const chunk of localChunks) { out.set(chunk, pos); pos += chunk.length; }
  for (const chunk of centralChunks) { out.set(chunk, pos); pos += chunk.length; }
  out.set(eocd, pos);
  return out;
}

// --- WordprocessingML Helpers ---
function wRun(text, opts = {}) {
  const rPr = [];
  if (opts.bold) rPr.push('<w:b/>');
  if (opts.italic) rPr.push('<w:i/>');
  if (opts.color) rPr.push(`<w:color w:val="${opts.color.replace('#', '')}"/>`);
  if (opts.size) rPr.push(`<w:sz w:val="${opts.size * 2}"/><w:szCs w:val="${opts.size * 2}"/>`);
  if (opts.font) rPr.push(`<w:rFonts w:ascii="${opts.font}" w:hAnsi="${opts.font}" w:cs="${opts.font}"/>`);

  const lines = String(text ?? '').split('\n');
  const content = lines.map((line, idx) => {
    const t = `<w:t xml:space="preserve">${escapeXml(line)}</w:t>`;
    return idx === 0 ? t : `<w:br/>${t}`;
  }).join('');

  return `<w:r>${rPr.length ? `<w:rPr>${rPr.join('')}</w:rPr>` : ''}${content}</w:r>`;
}

function wPara(runsXml, opts = {}) {
  const pPr = [];
  if (opts.align) pPr.push(`<w:jc w:val="${opts.align}"/>`);
  const before = opts.spaceBefore ?? 0;
  const after = opts.spaceAfter ?? 80;
  const line = opts.line ?? 276;
  pPr.push(`<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/>`);
  if (opts.keepNext) pPr.push('<w:keepNext/>');
  if (opts.shading) pPr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${opts.shading.replace('#', '')}"/>`);
  if (opts.leftBorder) {
    pPr.push(`<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="${opts.leftBorder.replace('#', '')}"/></w:pBdr>`);
  }
  if (opts.indentLeft) {
    pPr.push(`<w:ind w:left="${opts.indentLeft}"/>`);
  }
  return `<w:p><w:pPr>${pPr.join('')}</w:pPr>${runsXml}</w:p>`;
}

function renderMultilineParagraphs(lines, opts = {}) {
  const arr = Array.isArray(lines) ? lines : String(lines ?? '').split('\n');
  const filtered = arr.length ? arr : [''];
  return filtered.map((line, i) => {
    const isHot = String(line).startsWith('[HOT THOUGHT]');
    if (isHot) {
      return wPara(
        wRun('HOT THOUGHT: ', { bold: true, color: 'B85D3B', size: opts.size || 9.5 }) +
        wRun(line.replace('[HOT THOUGHT]', '').trim(), { bold: true, color: '1F2933', size: opts.size || 9.5 }),
        { spaceAfter: i === filtered.length - 1 ? 20 : 60, shading: 'FBF0EB', leftBorder: 'B85D3B' }
      );
    }
    return wPara(
      wRun(line, { size: opts.size || 9.5, color: opts.color || '1F2933', bold: opts.bold, italic: opts.italic }),
      { spaceAfter: i === filtered.length - 1 ? 20 : 50, line: 255 }
    );
  }).join('');
}

function wTable(headers, rows, colWidthPcts, usableDxa, fontSize = 9) {
  const colWidthsDxa = colWidthPcts.map((pct) => Math.max(600, Math.round((pct / 100) * usableDxa)));
  const gridXml = colWidthsDxa.map((w) => `<w:gridCol w:w="${w}"/>`).join('');

  const headerCells = headers.map((h, i) => `
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="${colWidthsDxa[i]}" w:type="dxa"/>
        <w:shd w:val="clear" w:color="auto" w:fill="2D6A5B"/>
        <w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar>
        <w:vAlign w:val="center"/>
      </w:tcPr>
      ${wPara(wRun(h, { bold: true, color: 'FFFFFF', size: fontSize }), { spaceAfter: 0, line: 240 })}
    </w:tc>
  `).join('');

  const bodyRows = rows.map((row, rIdx) => {
    const rowFill = rIdx % 2 === 1 ? 'FAF8F4' : 'FFFFFF';
    const cells = row.map((cellLines, cIdx) => `
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${colWidthsDxa[cIdx]}" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="${rowFill}"/>
          <w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar>
          <w:vAlign w:val="top"/>
        </w:tcPr>
        ${renderMultilineParagraphs(cellLines, { size: fontSize })}
      </w:tc>
    `).join('');
    return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cells}</w:tr>`;
  }).join('');

  return `
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="${usableDxa}" w:type="dxa"/>
        <w:tblLayout w:type="fixed"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="C9C2B6"/>
          <w:left w:val="single" w:sz="6" w:space="0" w:color="C9C2B6"/>
          <w:bottom w:val="single" w:sz="6" w:space="0" w:color="C9C2B6"/>
          <w:right w:val="single" w:sz="6" w:space="0" w:color="C9C2B6"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid>${gridXml}</w:tblGrid>
      <w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>${headerCells}</w:tr>
      ${bodyRows}
    </w:tbl>
    ${wPara('', { spaceAfter: 100 })}
  `;
}

function wCalloutBox(title, body, tone, usableDxa) {
  const palette = {
    warm: { fill: 'FBF0EB', border: 'B85D3B', titleColor: '944426' },
    moss: { fill: 'EAF5EE', border: '2E7D4F', titleColor: '1F5E39' },
    sage: { fill: 'E9F2EE', border: '2D6A5B', titleColor: '225347' }
  }[tone] || { fill: 'E9F2EE', border: '2D6A5B', titleColor: '225347' };

  return `
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="${usableDxa}" w:type="dxa"/>
        <w:tblLayout w:type="fixed"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
          <w:right w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
          <w:bottom w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
          <w:left w:val="single" w:sz="24" w:space="0" w:color="${palette.border}"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid><w:gridCol w:w="${usableDxa}"/></w:tblGrid>
      <w:tr>
        <w:trPr><w:cantSplit/></w:trPr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${usableDxa}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="${palette.fill}"/>
            <w:tcMar><w:top w:w="110" w:type="dxa"/><w:bottom w:w="110" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${wPara(wRun(title, { bold: true, color: palette.titleColor, size: 10 }), { spaceAfter: 40 })}
          ${renderMultilineParagraphs(body, { size: 10, color: '1F2933' })}
        </w:tc>
      </w:tr>
    </w:tbl>
    ${wPara('', { spaceAfter: 100 })}
  `;
}

function wSectionCard(label, body, usableDxa) {
  return `
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="${usableDxa}" w:type="dxa"/>
        <w:tblLayout w:type="fixed"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
          <w:left w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
          <w:bottom w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
          <w:right w:val="single" w:sz="4" w:space="0" w:color="DDD7CB"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid><w:gridCol w:w="${usableDxa}"/></w:tblGrid>
      <w:tr>
        <w:trPr><w:cantSplit/></w:trPr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${usableDxa}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="F4F1EA"/>
            <w:tcMar><w:top w:w="70" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${wPara(wRun(label, { bold: true, color: '2D6A5B', size: 9.5 }), { spaceAfter: 0 })}
        </w:tc>
      </w:tr>
      <w:tr>
        <w:trPr><w:cantSplit/></w:trPr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${usableDxa}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/>
            <w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="110" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${renderMultilineParagraphs(body, { size: 10, color: '1F2933' })}
        </w:tc>
      </w:tr>
    </w:tbl>
    ${wPara('', { spaceAfter: 80 })}
  `;
}

function buildBodyXml(docModel) {
  const isLandscape = docModel.orientation === 'landscape';
  const pageW = isLandscape ? 15840 : 12240;
  const pageH = isLandscape ? 12240 : 15840;
  const margin = 864; // 0.6 inch
  const usableDxa = pageW - margin * 2;

  const chunks = [];

  // Editorial Header Banner Table
  chunks.push(`
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="${usableDxa}" w:type="dxa"/>
        <w:tblLayout w:type="fixed"/>
        <w:tblBorders>
          <w:top w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>
          <w:bottom w:val="single" w:sz="18" w:space="0" w:color="2D6A5B"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid>
        <w:gridCol w:w="${Math.round(usableDxa * 0.72)}"/>
        <w:gridCol w:w="${usableDxa - Math.round(usableDxa * 0.72)}"/>
      </w:tblGrid>
      <w:tr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${Math.round(usableDxa * 0.72)}" w:type="dxa"/>
            <w:tcMar><w:top w:w="40" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${wPara(wRun(`${docModel.code.toUpperCase()}  •  ${docModel.chapterRef}`, { bold: true, color: '2D6A5B', size: 9 }), { spaceAfter: 30 })}
          ${wPara(wRun(docModel.title, { bold: true, color: '1F2933', size: 17, font: 'Georgia' }), { spaceAfter: 20 })}
          ${docModel.sessionTitle && docModel.sessionTitle !== docModel.title
            ? wPara(wRun(`Session: ${docModel.sessionTitle}`, { italic: true, color: '5C6670', size: 10 }), { spaceAfter: 0 })
            : ''}
        </w:tc>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${usableDxa - Math.round(usableDxa * 0.72)}" w:type="dxa"/>
            <w:vAlign w:val="bottom"/>
            <w:tcMar><w:top w:w="40" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tcMar>
          </w:tcPr>
          ${wPara(wRun('MIND OVER MOOD (2nd Ed.)', { bold: true, color: '5C6670', size: 8.5 }), { align: 'right', spaceAfter: 30 })}
          ${wPara(wRun(`Date: ${docModel.date}`, { color: '1F2933', size: 9.5 }), { align: 'right', spaceAfter: 0 })}
        </w:tc>
      </w:tr>
    </w:tbl>
    ${wPara('', { spaceAfter: 120 })}
  `);

  for (const block of docModel.blocks) {
    if (block.type === 'callout') {
      chunks.push(wCalloutBox(block.title, block.body, block.tone, usableDxa));
    } else if (block.type === 'table') {
      const fSize = block.headers.length >= 6 ? 8.5 : 9.5;
      chunks.push(wTable(block.headers, block.rows, block.colWidths, usableDxa, fSize));
    } else if (block.type === 'sections') {
      if (block.heading) {
        chunks.push(wPara(wRun(block.heading, { bold: true, color: '1F2933', size: 12, font: 'Georgia' }), { spaceBefore: 100, spaceAfter: 80, keepNext: true }));
      }
      for (const item of block.items) {
        chunks.push(wSectionCard(item.label, item.body, usableDxa));
      }
    } else if (block.type === 'moodShift') {
      chunks.push(wPara(wRun(block.title, { bold: true, color: '2D6A5B', size: 10.5 }), { spaceBefore: 60, spaceAfter: 60, keepNext: true }));
      const rows = block.items.map((it) => {
        const diff = it.after - it.before;
        const barLen = Math.round(it.after / 5);
        const bar = '█'.repeat(Math.max(0, barLen)) + '░'.repeat(Math.max(0, 20 - barLen));
        return [
          [it.name],
          [`${it.before}%`],
          [`${it.after}%`],
          [`${diff > 0 ? '+' : ''}${diff}%`],
          [bar]
        ];
      });
      chunks.push(wTable(['Mood', 'Before', 'Now', 'Change', 'Current Intensity'], rows, [24, 14, 14, 16, 32], usableDxa, 9));
    } else if (block.type === 'arrowChain') {
      chunks.push(wPara(wRun('Downward Arrow Progression', { bold: true, color: '2D6A5B', size: 11 }), { spaceBefore: 60, spaceAfter: 60 }));
      block.steps.forEach((stepText, idx) => {
        chunks.push(wPara(wRun(`↓  ${block.question}`, { italic: true, color: '5C6670', size: 9.5 }), { align: 'center', spaceBefore: 40, spaceAfter: 40 }));
        chunks.push(wSectionCard(`Level ${idx + 1}`, stepText, usableDxa));
      });
    } else if (block.type === 'ladder') {
      chunks.push(wPara(wRun(block.title, { bold: true, color: '2D6A5B', size: 11 }), { spaceBefore: 60, spaceAfter: 60, keepNext: true }));
      const rows = block.items.map((it) => {
        const blocks = Math.round((it.rating || 0) / 10);
        const meter = '■'.repeat(blocks) + '□'.repeat(Math.max(0, 10 - blocks));
        return [[`Rung ${it.stepNumber}`], [it.situation], [`${it.rating} / 100  ${meter}`]];
      });
      chunks.push(wTable(['Step', 'Avoided Situation (Top = Most Feared → Bottom = Least Feared)', 'Anxiety Rating'], rows, [14, 58, 28], usableDxa, 9.5));
    } else if (block.type === 'pie') {
      chunks.push(wPara(wRun(block.title, { bold: true, color: '2D6A5B', size: 11 }), { spaceBefore: 60, spaceAfter: 60, keepNext: true }));
      const totalPct = block.slices.reduce((a, b) => a + (Number(b.pct) || 0), 0);
      const rows = block.slices.map((s) => {
        const bars = Math.round((s.pct || 0) / 5);
        return [
          [s.isSelf ? `${s.label} (Self)` : s.label],
          [`${s.pct}%`],
          ['█'.repeat(Math.max(0, bars)) + '░'.repeat(Math.max(0, 20 - bars))]
        ];
      });
      rows.push([['Total Allocated'], [`${totalPct}%`], [totalPct === 100 ? 'Complete (100%)' : 'Adjust slices to total 100%']]);
      chunks.push(wTable(['Contributing Person or Circumstance', 'Share', 'Visual Proportion'], rows, [50, 14, 36], usableDxa, 9.5));
    } else if (block.type === 'scaleTable') {
      const scoreLabels = ['0 (Not at all)', '1 (Sometimes)', '2 (Frequently)', '3 (Most of the time)'];
      const rows = block.items.map((it) => [
        [String(it.index)],
        [it.text],
        [it.score !== null ? scoreLabels[it.score] : 'Not rated']
      ]);
      rows.push([[''], ['TOTAL SCORE'], [`${block.total} / ${block.maxScore}`]]);
      chunks.push(wTable(['#', 'Symptom (Experienced Over the Last Week)', 'Rating (0–3)'], rows, [8, 66, 26], usableDxa, 9));
    }
  }

  // Section properties (page size, orientation, margins, footer reference)
  const sectPr = `
    <w:sectPr>
      <w:footerReference w:type="default" r:id="rId1"/>
      <w:pgSz w:w="${pageW}" w:h="${pageH}"${isLandscape ? ' w:orient="landscape"' : ''}/>
      <w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="432" w:footer="432" w:gutter="0"/>
    </w:sectPr>
  `;

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${chunks.join('\n')}
    ${sectPr}
  </w:body>
</w:document>`;
}

export function generateDocxBytes(docModel) {
  const nowIso = new Date().toISOString();

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:color w:val="1F2933"/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
  </w:style>
</w:styles>`;

  const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${wPara(wRun(docModel.attribution, { italic: true, color: '6E7781', size: 8 }), { align: 'center', spaceAfter: 0 })}
</w:ftr>`;

  const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(`${docModel.code} - ${docModel.title}`)}</dc:title>
  <dc:creator>Mind Over Mood Local CBT Studio</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`;

  const appXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>Mind Over Mood Local CBT Worksheet Studio</Application>
</Properties>`;

  const documentXml = buildBodyXml(docModel);

  return buildZip([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rootRels },
    { name: 'docProps/core.xml', content: coreXml },
    { name: 'docProps/app.xml', content: appXml },
    { name: 'word/_rels/document.xml.rels', content: docRels },
    { name: 'word/styles.xml', content: stylesXml },
    { name: 'word/footer1.xml', content: footerXml },
    { name: 'word/document.xml', content: documentXml }
  ]);
}
