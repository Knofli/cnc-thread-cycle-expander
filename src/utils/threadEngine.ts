import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  GCodeLine,
  GCodeOptions,
  ThreadCalculation,
  ThreadConfig,
  ThreadPass,
  ThreadWarning,
} from '../types/threading';

export const DEFAULT_GCODE_OPTIONS: GCodeOptions = {
  includeLineNumbers: true,
  includeComments: true,
  fanucG33Code: 'G33',
  fanucG76Format: '2-line',
  siemensCycleFormat: 'G76-ISO',
  heidenhainCycleFormat: 'G76',
};

function fmt(num: number, decimals = 3): string {
  if (!Number.isFinite(num)) return '0';
  const rounded = Number(num.toFixed(decimals));
  // Ensure clean decimal output without -0
  const clean = Math.abs(rounded) < 1e-9 ? 0 : rounded;
  return clean.toFixed(decimals).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m));
}

function fmtFixed(num: number, decimals = 3): string {
  if (!Number.isFinite(num)) return '0.000';
  const clean = Math.abs(num) < 1e-9 ? 0 : num;
  return clean.toFixed(decimals);
}

function fmtMicrons(mm: number): string {
  return String(Math.max(1, Math.round(mm * 1000)));
}

function pad2(n: number): string {
  return String(Math.max(0, Math.min(99, Math.round(n)))).padStart(2, '0');
}

export function computeNominalRadialDepth(config: ThreadConfig): number {
  const pitch = Math.max(0.05, config.pitch || 0.05);
  if (config.customDepthOverride) {
    return Math.max(0.05, config.customDepth || 0.1);
  }
  switch (config.profile) {
    case 'metric':
      return config.side === 'external' ? 0.61343 * pitch : 0.54127 * pitch;
    case 'whitworth':
      return 0.64033 * pitch;
    case 'trapezoidal': {
      const ac = pitch <= 1.5 ? 0.25 : pitch <= 5 ? 0.5 : 1.0;
      return 0.5 * pitch + ac;
    }
    case 'custom': {
      const angleRad = ((Math.max(1, Math.min(120, config.profileAngle)) / 2) * Math.PI) / 180;
      const H = pitch / (2 * Math.tan(angleRad));
      return Math.max(0.05, 0.72 * H);
    }
  }
}

export function calculateThread(
  config: ThreadConfig,
  options: GCodeOptions = DEFAULT_GCODE_OPTIONS,
  lang: Language = 'cs'
): ThreadCalculation {
  const t = TRANSLATIONS[lang];
  const D = Math.max(1, config.diameter || 1);
  const P = Math.max(0.05, config.pitch || 0.05);
  const starts = Math.max(1, Math.min(12, Math.round(config.starts || 1)));
  const lead = P * starts;
  const L = Math.max(1, config.length || 1);
  const S = Math.max(10, config.spindleRpm || 10);
  const q1 = Math.max(0.02, config.firstPassDepth || 0.1);
  const qMin = Math.max(0.01, Math.min(q1, config.minPassDepth || 0.04));
  const springPasses = Math.max(0, Math.min(10, Math.round(config.springPasses ?? 2)));
  const xClearOffset = Math.max(0.5, config.xClearance || 2.0);
  const leadIn = Math.max(0.5, config.leadIn || 2.0);
  const leadOut = Math.max(0, config.leadOut || 0);

  const radialDepth = computeNominalRadialDepth(config);
  const majorDiameter = D;
  const minorDiameter = Math.max(0.2, D - 2 * radialDepth);
  const pitchDiameter = (majorDiameter + minorDiameter) / 2;

  const xStartSurface = config.side === 'external' ? majorDiameter : minorDiameter;
  const xFinal = config.side === 'external' ? minorDiameter : majorDiameter;
  const xClear =
    config.side === 'external'
      ? majorDiameter + 2 * xClearOffset
      : Math.max(0.5, minorDiameter - 2 * xClearOffset);

  const feedRateMmMin = S * lead;
  const cuttingSpeedMMin = (Math.PI * D * S) / 1000;
  // Practical servo acceleration rule of thumb: leadIn >= (S * lead) / 500
  const recommendedLeadIn = Math.max(2.0, Number(((S * lead) / 500).toFixed(1)));

  // Build radial depth steps (roughing + spring passes)
  const depths: Array<{ depth: number; inc: number; type: 'roughing' | 'finishing' }> = [];
  let prevDepth = 0;
  let stepIdx = 1;
  const maxPasses = 80;

  if (config.infeedMethod === 'constant') {
    while (prevDepth < radialDepth - 1e-6 && stepIdx <= maxPasses) {
      const nextDepth = Math.min(radialDepth, prevDepth + q1);
      depths.push({
        depth: nextDepth,
        inc: nextDepth - prevDepth,
        type: 'roughing',
      });
      prevDepth = nextDepth;
      stepIdx++;
    }
  } else {
    // Degressive (Constant chip cross-section): d_n = q1 * sqrt(n), clamped by qMin
    while (prevDepth < radialDepth - 1e-6 && stepIdx <= maxPasses) {
      const idealNext = q1 * Math.sqrt(stepIdx);
      let inc = idealNext - prevDepth;
      if (inc < qMin) {
        inc = qMin;
      }
      const nextDepth = Math.min(radialDepth, prevDepth + inc);
      // Avoid tiny sliver pass at the very end by merging if remaining <= 0.4 * qMin
      if (radialDepth - nextDepth > 0 && radialDepth - nextDepth < qMin * 0.4) {
        depths.push({
          depth: radialDepth,
          inc: radialDepth - prevDepth,
          type: 'roughing',
        });
        prevDepth = radialDepth;
        break;
      }
      depths.push({
        depth: nextDepth,
        inc: nextDepth - prevDepth,
        type: 'roughing',
      });
      prevDepth = nextDepth;
      stepIdx++;
    }
  }

  for (let s = 0; s < springPasses; s++) {
    depths.push({
      depth: radialDepth,
      inc: 0,
      type: 'finishing',
    });
  }

  const flankTan =
    config.infeedMethod === 'flank'
      ? Math.tan((Math.max(0, Math.min(44, config.infeedAngle)) * Math.PI) / 180)
      : 0;

  const baseZStart = config.zStart + leadIn;
  const baseZEnd = config.zStart - L - leadOut;

  // Generate ThreadPass list (repeating per start if starts > 1)
  const passes: ThreadPass[] = [];
  let globalPassNo = 1;

  for (let i = 0; i < depths.length; i++) {
    const step = depths[i];
    const xTarget =
      config.side === 'external'
        ? xStartSurface - 2 * step.depth
        : xStartSurface + 2 * step.depth;

    const flankZOffset = step.depth * flankTan;

    for (let st = 0; st < starts; st++) {
      const startShift = st * P; // Shift Z start by pitch for each start
      passes.push({
        passNumber: globalPassNo++,
        startIndex: st + 1,
        type: step.type,
        radialIncrement: step.inc,
        cumulativeDepth: step.depth,
        xDiameter: xTarget,
        zStartPass: baseZStart + flankZOffset + startShift,
        zEndPass: baseZEnd,
      });
    }
  }

  // Warnings
  const warnings: ThreadWarning[] = [];
  if (config.side === 'internal' && minorDiameter <= 2) {
    warnings.push({
      severity: 'error',
      message: t.warnings.smallBore(fmt(minorDiameter, 2)),
    });
  }
  if (config.side === 'internal' && xClear <= 0.5) {
    warnings.push({
      severity: 'error',
      message: t.warnings.clearBelowAxis(fmt(xClear, 2)),
    });
  }
  if (feedRateMmMin > 4000) {
    warnings.push({
      severity: 'warning',
      message: t.warnings.highFeed(Math.round(feedRateMmMin)),
    });
  }
  if (leadIn < recommendedLeadIn) {
    warnings.push({
      severity: 'warning',
      message: t.warnings.shortLeadIn(fmt(leadIn, 1), fmt(recommendedLeadIn, 1)),
    });
  }
  if (q1 > radialDepth) {
    warnings.push({
      severity: 'warning',
      message: t.warnings.q1ExceedsDepth(fmt(q1, 2), fmt(radialDepth, 2)),
    });
  }

  // Generate G-code for selected controller & cycle
  const rawLines = buildGCodeLines(
    config,
    options,
    {
      radialDepth,
      minorDiameter,
      xStartSurface,
      xFinal,
      xClear,
      lead,
      baseZStart,
      baseZEnd,
      passes,
    },
    lang
  );

  // Format line numbers & sync gcodeLineIndex onto passes
  let seq = 10;
  const gcodeLines: GCodeLine[] = rawLines.map((item, idx) => {
    const lineNum = options.includeLineNumbers ? seq : idx + 1;
    let formatted = item.text;

    if (options.includeLineNumbers) {
      // Keep '%' and program header lines unnumbered in Fanuc
      const trimmed = item.text.trim();
      const skipN =
        trimmed === '%' ||
        trimmed.startsWith('O') ||
        trimmed.startsWith(';') ||
        trimmed.startsWith('(') ||
        trimmed === '';
      if (!skipN) {
        formatted = `N${seq} ${item.text}`;
        seq += 10;
      }
    }

    if (item.passNumber !== undefined) {
      const targetPass = passes.find((p) => p.passNumber === item.passNumber);
      if (targetPass && targetPass.gcodeLineIndex === undefined) {
        targetPass.gcodeLineIndex = idx;
      }
    }

    return {
      lineNumber: lineNum,
      text: formatted,
      passNumber: item.passNumber,
    };
  });

  return {
    radialDepth,
    majorDiameter,
    minorDiameter,
    pitchDiameter,
    xStartSurface,
    xFinal,
    xClear,
    lead,
    feedRateMmMin,
    cuttingSpeedMMin,
    recommendedLeadIn,
    passes,
    roughingCount: depths.filter((d) => d.type === 'roughing').length * starts,
    finishingCount: depths.filter((d) => d.type === 'finishing').length * starts,
    warnings,
    gcodeLines,
    gcodeText: gcodeLines.map((l) => l.text).join('\n'),
  };
}

interface RawLine {
  text: string;
  passNumber?: number;
}

interface BuildContext {
  radialDepth: number;
  minorDiameter: number;
  xStartSurface: number;
  xFinal: number;
  xClear: number;
  lead: number;
  baseZStart: number;
  baseZEnd: number;
  passes: ThreadPass[];
}

function sanitizeProgName(name: string): string {
  const cleaned = name
    .toUpperCase()
    .replace(/[^A-Z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  return cleaned || 'ZAVIT_CNC';
}

function buildGCodeLines(
  config: ThreadConfig,
  options: GCodeOptions,
  ctx: BuildContext,
  lang: Language
): RawLine[] {
  const c = TRANSLATIONS[lang].comments;
  const lines: RawLine[] = [];
  const progName = sanitizeProgName(config.programName);
  const spindleDir = config.hand === 'right' ? 'M03' : 'M04';
  const spindleDirShort = config.hand === 'right' ? 'M3' : 'M4';
  const sideLabel = config.side === 'external' ? c.ext : c.int;
  const handLabel = config.hand === 'right' ? c.right : c.left;

  const comment = (txt: string): RawLine[] => {
    if (!options.includeComments) return [];
    if (config.controller === 'fanuc') return [{ text: `(${txt})` }];
    return [{ text: `; ${txt}` }];
  };

  if (config.controller === 'fanuc') {
    lines.push({ text: '%' });
    lines.push({ text: `O0001 (${progName})` });
    lines.push(
      ...comment(
        `FANUC ${config.cycleMode.toUpperCase()} | D=${fmt(config.diameter, 3)} P=${fmt(config.pitch, 4)} L=${fmt(config.length, 2)} ${sideLabel} ${handLabel}`
      )
    );
    lines.push({ text: 'G21 G40 G99 G97' });
    lines.push({ text: `T${config.toolNumber || '0101'}` });
    lines.push({ text: `G97 S${Math.round(config.spindleRpm)} ${spindleDir}` });
    lines.push({
      text: `G00 X${fmtFixed(ctx.xClear, 3)} Z${fmtFixed(ctx.baseZStart, 3)}${config.coolant ? ' M08' : ''}`,
    });

    if (config.cycleMode === 'g33') {
      const gCmd = options.fanucG33Code;
      lines.push(...comment(`${c.passesList} (${gCmd}) - ${c.totalPasses} ${ctx.passes.length}`));
      for (const pass of ctx.passes) {
        const tag = pass.type === 'finishing' ? c.finishingTag : `AP=${fmt(pass.radialIncrement, 3)}`;
        lines.push(
          ...comment(
            `${c.passLabel} ${pass.passNumber}${config.starts > 1 ? ` / ${c.startLabel} ${pass.startIndex}` : ''} (${tag})`
          )
        );
        lines.push({
          text: `G00 X${fmtFixed(pass.xDiameter, 3)} Z${fmtFixed(pass.zStartPass, 3)}`,
          passNumber: pass.passNumber,
        });
        lines.push({
          text: `${gCmd} Z${fmtFixed(pass.zEndPass, 3)} F${fmtFixed(ctx.lead, 4)}`,
          passNumber: pass.passNumber,
        });
        if (config.chamferPullout) {
          const exitPull = Math.min(ctx.lead, 2.0);
          lines.push({
            text: `${gCmd} X${fmtFixed(ctx.xClear, 3)} Z${fmtFixed(pass.zEndPass - exitPull, 3)} F${fmtFixed(ctx.lead, 4)}`,
            passNumber: pass.passNumber,
          });
        } else {
          lines.push({
            text: `G00 X${fmtFixed(ctx.xClear, 3)}`,
            passNumber: pass.passNumber,
          });
        }
        lines.push({
          text: `G00 Z${fmtFixed(ctx.baseZStart, 3)}`,
          passNumber: pass.passNumber,
        });
      }
    } else {
      // Fanuc G76
      if (options.fanucG76Format === '2-line') {
        const springStr = pad2(config.springPasses);
        const chamferCode = config.chamferPullout ? '10' : '00';
        const angleCode = pad2(
          config.infeedMethod === 'flank'
            ? Math.round(config.profileAngle)
            : config.profileAngle
        );
        const qMinMicrons = fmtMicrons(config.minPassDepth);
        const finishAllow = fmtFixed(Math.min(0.1, config.minPassDepth), 3);
        const depthMicrons = fmtMicrons(ctx.radialDepth);
        const q1Microns = fmtMicrons(config.firstPassDepth);

        lines.push(...comment(c.fanuc2Line));
        for (let st = 0; st < config.starts; st++) {
          const zStartSt = ctx.baseZStart + st * config.pitch;
          if (config.starts > 1) {
            lines.push(...comment(`${c.startLabel} ${st + 1} ${c.startOf} ${config.starts}`));
            lines.push({ text: `G00 X${fmtFixed(ctx.xClear, 3)} Z${fmtFixed(zStartSt, 3)}` });
          }
          lines.push({
            text: `G76 P${springStr}${chamferCode}${angleCode} Q${qMinMicrons} R${finishAllow}`,
          });
          lines.push({
            text: `G76 X${fmtFixed(ctx.xFinal, 3)} Z${fmtFixed(ctx.baseZEnd, 3)} P${depthMicrons} Q${q1Microns} F${fmtFixed(ctx.lead, 4)}`,
          });
        }
      } else {
        // Fanuc 1-line G76 (10T/15T/Haas)
        const angleOneLine =
          config.infeedMethod === 'flank' ? Math.round(config.infeedAngle * 2) : config.profileAngle;
        lines.push(...comment(c.fanuc1Line));
        for (let st = 0; st < config.starts; st++) {
          const zStartSt = ctx.baseZStart + st * config.pitch;
          if (config.starts > 1) {
            lines.push({ text: `G00 X${fmtFixed(ctx.xClear, 3)} Z${fmtFixed(zStartSt, 3)}` });
          }
          lines.push({
            text: `G76 X${fmtFixed(ctx.xFinal, 3)} Z${fmtFixed(ctx.baseZEnd, 3)} K${fmtFixed(ctx.radialDepth, 3)} D${fmtFixed(config.firstPassDepth, 3)} F${fmtFixed(ctx.lead, 4)} A${Math.round(angleOneLine)}`,
          });
        }
      }
    }

    lines.push({ text: `G00 X${fmtFixed(ctx.xClear + 20, 3)} Z100.000${config.coolant ? ' M09' : ''}` });
    lines.push({ text: 'M05' });
    lines.push({ text: 'M30' });
    lines.push({ text: '%' });
    return lines;
  }

  if (config.controller === 'siemens') {
    lines.push(...comment(`PROGRAM: ${progName}.MPF`));
    lines.push(
      ...comment(
        `SIEMENS SINUMERIK | D=${fmt(config.diameter, 3)} P=${fmt(config.pitch, 4)} L=${fmt(config.length, 2)} ${sideLabel} ${handLabel}`
      )
    );
    lines.push({ text: 'G90 G95 G71 G40' });
    lines.push({ text: `T="ZAVIT_NUZ" D1` });
    lines.push({ text: `G97 S${Math.round(config.spindleRpm)} ${spindleDirShort}` });
    lines.push({
      text: `G0 X${fmtFixed(ctx.xClear, 3)} Z${fmtFixed(ctx.baseZStart, 3)}${config.coolant ? ' M8' : ''}`,
    });

    if (config.cycleMode === 'g33') {
      lines.push(...comment(`${c.passesList} (SINUMERIK G33) - ${c.totalPasses} ${ctx.passes.length}`));
      for (const pass of ctx.passes) {
        const tag = pass.type === 'finishing' ? c.finishingTag : `AP=${fmt(pass.radialIncrement, 3)}`;
        lines.push(
          ...comment(
            `${c.passLabel} ${pass.passNumber}${config.starts > 1 ? ` / ${c.startLabel} ${pass.startIndex}` : ''} (${tag})`
          )
        );
        const sfAngle =
          config.starts > 1 ? ` SF=${fmt((pass.startIndex - 1) * (360 / config.starts), 2)}` : '';
        lines.push({
          text: `G0 X${fmtFixed(pass.xDiameter, 3)} Z${fmtFixed(
            config.starts > 1 ? ctx.baseZStart + pass.cumulativeDepth * (config.infeedMethod === 'flank' ? Math.tan((config.infeedAngle * Math.PI) / 180) : 0) : pass.zStartPass,
            3
          )}`,
          passNumber: pass.passNumber,
        });
        lines.push({
          text: `G33 Z${fmtFixed(pass.zEndPass, 3)} K${fmtFixed(ctx.lead, 4)}${sfAngle}`,
          passNumber: pass.passNumber,
        });
        lines.push({
          text: `G0 X${fmtFixed(ctx.xClear, 3)}`,
          passNumber: pass.passNumber,
        });
        lines.push({
          text: `G0 Z${fmtFixed(ctx.baseZStart, 3)}`,
          passNumber: pass.passNumber,
        });
      }
    } else if (options.siemensCycleFormat === 'CYCLE97') {
      const kType = config.side === 'external' ? 0 : 1; // 0 = external, 1 = internal
      const approxRough = Math.max(1, Math.round(ctx.radialDepth / config.firstPassDepth));
      const infeedAng = config.infeedMethod === 'flank' ? fmt(config.infeedAngle, 1) : '0';
      lines.push(...comment('SIEMENS CYKLUS CYCLE97 (PIT, MPIT, SPL, FPL, DM1, DM2, APP, ROP, TDEP, FAL, IANG, NSP, NRC, NID, VARI, NUMTH)'));
      lines.push({
        text: `CYCLE97(${fmtFixed(ctx.lead, 4)},0,${fmtFixed(config.zStart, 3)},${fmtFixed(ctx.baseZEnd, 3)},${fmtFixed(ctx.xStartSurface, 3)},${fmtFixed(ctx.xStartSurface, 3)},${fmtFixed(config.leadIn, 2)},${fmtFixed(config.leadOut, 2)},${fmtFixed(ctx.radialDepth, 3)},0.05,${infeedAng},0,${approxRough},${config.springPasses},${kType},${config.starts})`,
      });
    } else {
      // Siemens ISO Dialect G291 -> G76
      const springStr = pad2(config.springPasses);
      const chamferCode = config.chamferPullout ? '10' : '00';
      const angleCode = pad2(config.profileAngle);
      const qMinMicrons = fmtMicrons(config.minPassDepth);
      const finishAllow = fmtFixed(Math.min(0.1, config.minPassDepth), 3);
      const depthMicrons = fmtMicrons(ctx.radialDepth);
      const q1Microns = fmtMicrons(config.firstPassDepth);
      lines.push(...comment(c.siemensIso));
      lines.push({ text: 'G291' });
      lines.push({
        text: `G76 P${springStr}${chamferCode}${angleCode} Q${qMinMicrons} R${finishAllow}`,
      });
      lines.push({
        text: `G76 X${fmtFixed(ctx.xFinal, 3)} Z${fmtFixed(ctx.baseZEnd, 3)} P${depthMicrons} Q${q1Microns} F${fmtFixed(ctx.lead, 4)}`,
      });
      lines.push({ text: 'G290' });
    }

    lines.push({ text: `G0 X${fmtFixed(ctx.xClear + 20, 3)} Z100.000${config.coolant ? ' M9' : ''}` });
    lines.push({ text: 'M5' });
    lines.push({ text: 'M30' });
    return lines;
  }

  // HEIDENHAIN (CNC PILOT 640 / DIN PLUS & ISO)
  lines.push({ text: `%${progName}.NC` });
  lines.push(
    ...comment(
      `HEIDENHAIN CNC PILOT | D=${fmt(config.diameter, 3)} P=${fmt(config.pitch, 4)} L=${fmt(config.length, 2)} ${sideLabel} ${handLabel}`
    )
  );
  lines.push({ text: 'G71 G90 G95' });
  lines.push({ text: `T1` });
  lines.push({ text: `G97 S${Math.round(config.spindleRpm)} ${spindleDirShort}` });
  lines.push({
    text: `G0 X${fmtFixed(ctx.xClear, 3)} Z${fmtFixed(ctx.baseZStart, 3)}${config.coolant ? ' M8' : ''}`,
  });

  if (config.cycleMode === 'g33') {
    lines.push(...comment(`HEIDENHAIN G33 ${c.passesList} - ${c.totalPasses} ${ctx.passes.length}`));
    for (const pass of ctx.passes) {
      const tag = pass.type === 'finishing' ? c.finishingTag : `AP=${fmt(pass.radialIncrement, 3)}`;
      lines.push(
        ...comment(
          `${c.passLabel} ${pass.passNumber}${config.starts > 1 ? ` / ${c.startLabel} ${pass.startIndex}` : ''} (${tag})`
        )
      );
      lines.push({
        text: `G0 X${fmtFixed(pass.xDiameter, 3)} Z${fmtFixed(pass.zStartPass, 3)}`,
        passNumber: pass.passNumber,
      });
      lines.push({
        text: `G33 Z${fmtFixed(pass.zEndPass, 3)} F${fmtFixed(ctx.lead, 4)}`,
        passNumber: pass.passNumber,
      });
      lines.push({
        text: `G0 X${fmtFixed(ctx.xClear, 3)}`,
        passNumber: pass.passNumber,
      });
      lines.push({
        text: `G0 Z${fmtFixed(ctx.baseZStart, 3)}`,
        passNumber: pass.passNumber,
      });
    }
  } else if (options.heidenhainCycleFormat === 'G31') {
    const typeFlag = config.side === 'external' ? 1 : 2;
    lines.push(...comment(c.heidenhainG31));
    lines.push({
      text: `G31 X${fmtFixed(ctx.xStartSurface, 3)} Z${fmtFixed(config.zStart, 3)} K${fmtFixed(ctx.baseZEnd, 3)} F${fmtFixed(ctx.lead, 4)} P${fmtFixed(ctx.radialDepth, 3)} I${fmtFixed(config.firstPassDepth, 3)} B${fmt(config.infeedMethod === 'flank' ? config.infeedAngle : 0, 1)} J${typeFlag} E${config.springPasses}`,
    });
  } else {
    // Heidenhain ISO G76
    const springStr = pad2(config.springPasses);
    const chamferCode = config.chamferPullout ? '10' : '00';
    const angleCode = pad2(config.profileAngle);
    const qMinMicrons = fmtMicrons(config.minPassDepth);
    const finishAllow = fmtFixed(Math.min(0.1, config.minPassDepth), 3);
    const depthMicrons = fmtMicrons(ctx.radialDepth);
    const q1Microns = fmtMicrons(config.firstPassDepth);

    lines.push(...comment(c.heidenhainG76));
    for (let st = 0; st < config.starts; st++) {
      const zStartSt = ctx.baseZStart + st * config.pitch;
      if (config.starts > 1) {
        lines.push({ text: `G0 X${fmtFixed(ctx.xClear, 3)} Z${fmtFixed(zStartSt, 3)}` });
      }
      lines.push({
        text: `G76 P${springStr}${chamferCode}${angleCode} Q${qMinMicrons} R${finishAllow}`,
      });
      lines.push({
        text: `G76 X${fmtFixed(ctx.xFinal, 3)} Z${fmtFixed(ctx.baseZEnd, 3)} P${depthMicrons} Q${q1Microns} F${fmtFixed(ctx.lead, 4)}`,
      });
    }
  }

  lines.push({ text: `G0 X${fmtFixed(ctx.xClear + 20, 3)} Z100.000${config.coolant ? ' M9' : ''}` });
  lines.push({ text: 'M5' });
  lines.push({ text: 'M30' });
  return lines;
}
