import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { ThreadCalculation, ThreadConfig, ThreadPass } from '../types/threading';

interface ToolpathPreviewProps {
  config: ThreadConfig;
  calc: ThreadCalculation;
  activePassIndex: number | null;
  onSelectPass: (passIndex: number | null) => void;
  t: Translations;
}

interface Point2D {
  z: number;
  r: number; // radial X = diameter / 2
}

interface PassSegment {
  passIndex: number;
  pass: ThreadPass;
  approach: [Point2D, Point2D]; // from clear Z_start to pass X, Z_start
  cut: [Point2D, Point2D]; // G33 cut from Z_start_pass to Z_end
  retract: [Point2D, Point2D]; // pullout to X_clear
  returnZ: [Point2D, Point2D]; // rapid back to Z_start
}

export const ToolpathPreview: React.FC<ToolpathPreviewProps> = ({
  config,
  calc,
  activePassIndex,
  onSelectPass,
  t,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simSpeed, setSimSpeed] = useState<number>(1);
  // Progress across the currently animated pass: 0..1
  const [passProgress, setPassProgress] = useState(0);
  const [showRapids, setShowRapids] = useState(true);
  const [showTeeth, setShowTeeth] = useState(true);

  // Interactive zoom & pan
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  // Crosshair coordinates in CNC machine space (X diameter, Z)
  const [hoverCoord, setHoverCoord] = useState<{ xDia: number; z: number } | null>(null);

  // Build geometric segments for all passes
  const segments = useMemo<PassSegment[]>(() => {
    const rClear = calc.xClear / 2;
    const baseZStart = config.zStart + config.leadIn;
    const exitPull = config.chamferPullout ? Math.min(calc.lead, 2.0) : 0;

    return calc.passes.map((pass, idx) => {
      const rPass = pass.xDiameter / 2;
      const pZStartClear: Point2D = { z: baseZStart, r: rClear };
      const pCutStart: Point2D = { z: pass.zStartPass, r: rPass };
      const pCutEnd: Point2D = { z: pass.zEndPass, r: rPass };
      const pRetract: Point2D = { z: pass.zEndPass - exitPull, r: rClear };
      const pReturnZ: Point2D = { z: baseZStart, r: rClear };

      return {
        passIndex: idx,
        pass,
        approach: [pZStartClear, pCutStart],
        cut: [pCutStart, pCutEnd],
        retract: [pCutEnd, pRetract],
        returnZ: [pRetract, pReturnZ],
      };
    });
  }, [calc.passes, calc.xClear, calc.lead, config.zStart, config.leadIn, config.chamferPullout]);

  // Reset simulation if pass count shrinks below active index
  useEffect(() => {
    if (activePassIndex !== null && activePassIndex >= segments.length) {
      onSelectPass(segments.length > 0 ? segments.length - 1 : null);
      setPassProgress(0);
    }
  }, [segments.length, activePassIndex, onSelectPass]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying || segments.length === 0) return;

    let frameId: number;
    let lastTime = performance.now();
    let currentPass = activePassIndex ?? 0;
    let currentProg = passProgress;

    if (activePassIndex === null) {
      onSelectPass(0);
    }

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      // ~1.4 seconds per pass at 1x speed
      currentProg += dt * 0.72 * simSpeed;
      if (currentProg >= 1) {
        if (currentPass + 1 < segments.length) {
          currentPass += 1;
          currentProg = 0;
          onSelectPass(currentPass);
        } else {
          currentProg = 1;
          setPassProgress(1);
          setIsPlaying(false);
          return;
        }
      }
      setPassProgress(currentProg);
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, simSpeed, segments.length]);

  // Coordinate mapping: CNC (Z, R) -> SVG (vx, vy)
  // SVG viewBox is 900 x 440
  const VB_W = 900;
  const VB_H = 440;

  const bounds = useMemo(() => {
    const zMin = config.zStart - config.length - config.leadOut - Math.max(4, config.pitch * 1.5);
    const zMax = config.zStart + config.leadIn + Math.max(4, config.pitch * 1.5);
    const rMajor = calc.majorDiameter / 2;
    const rMinor = calc.minorDiameter / 2;
    const rClear = calc.xClear / 2;

    if (config.side === 'external') {
      const rTop = Math.max(rMajor, rClear) + Math.max(2.5, calc.radialDepth * 1.5);
      // Show centerline R=0 near bottom, plus a bit of lower half mirror for visual context
      const rBot = -Math.min(rMajor * 0.38, 8);
      return { zMin, zMax, rMin: rBot, rMax: rTop };
    } else {
      // Internal thread: center axis at bottom, upper wall from minor to major + stock wall
      const wallThickness = Math.max(4, calc.radialDepth * 2.5);
      const rTop = rMajor + wallThickness;
      const rBot = Math.min(0, rClear - 2);
      return { zMin, zMax, rMin: rBot, rMax: rTop };
    }
  }, [
    config.zStart,
    config.length,
    config.leadOut,
    config.leadIn,
    config.pitch,
    config.side,
    calc.majorDiameter,
    calc.minorDiameter,
    calc.xClear,
    calc.radialDepth,
  ]);

  // Aspect-balanced transform inside viewBox
  const transform = useMemo(() => {
    const padL = 62;
    const padR = 32;
    const padT = 32;
    const padB = 46;
    const drawW = VB_W - padL - padR;
    const drawH = VB_H - padT - padB;

    const spanZ = Math.max(1, bounds.zMax - bounds.zMin);
    const spanR = Math.max(1, bounds.rMax - bounds.rMin);

    const scaleZ = drawW / spanZ;
    const scaleR = drawH / spanR;
    // Allow mild vertical magnification (max 2.2x) on slender shafts so thread depth remains legible
    const baseScale = Math.min(scaleZ, scaleR);
    const scaleX = scaleZ;
    const scaleY = Math.min(scaleR, baseScale * 2.1);

    const usedW = spanZ * scaleX;
    const usedH = spanR * scaleY;
    const offsetX = padL + (drawW - usedW) / 2;
    const offsetY = padT + (drawH - usedH) / 2;

    const toSvg = (z: number, r: number) => ({
      x: offsetX + (z - bounds.zMin) * scaleX,
      y: offsetY + (bounds.rMax - r) * scaleY,
    });

    const fromSvg = (sx: number, sy: number) => ({
      z: bounds.zMin + (sx - offsetX) / scaleX,
      r: bounds.rMax - (sy - offsetY) / scaleY,
    });

    return { toSvg, fromSvg, scaleX, scaleY, offsetX, offsetY, usedW, usedH };
  }, [bounds]);

  // Compute current animated tool tip position
  const toolTip = useMemo<Point2D | null>(() => {
    if (segments.length === 0) return null;
    const idx = activePassIndex ?? 0;
    const seg = segments[Math.min(idx, segments.length - 1)];
    if (!seg) return null;

    // 4 sub-phases inside 0..1: 0..0.15 approach, 0.15..0.75 cut, 0.75..0.85 retract, 0.85..1.0 returnZ
    const p = passProgress;
    const lerp = (a: Point2D, b: Point2D, t: number): Point2D => ({
      z: a.z + (b.z - a.z) * t,
      r: a.r + (b.r - a.r) * t,
    });

    if (p < 0.15) return lerp(seg.approach[0], seg.approach[1], p / 0.15);
    if (p < 0.75) return lerp(seg.cut[0], seg.cut[1], (p - 0.15) / 0.6);
    if (p < 0.85) return lerp(seg.retract[0], seg.retract[1], (p - 0.75) / 0.1);
    return lerp(seg.returnZ[0], seg.returnZ[1], (p - 0.85) / 0.15);
  }, [segments, activePassIndex, passProgress]);

  // Workpiece & thread teeth polygon
  const workpieceGeometry = useMemo(() => {
    const zFace = config.zStart;
    const zBack = config.zStart - config.length - config.leadOut - Math.max(4, config.pitch);
    const zThreadEnd = config.zStart - config.length;
    const rMajor = calc.majorDiameter / 2;
    const rMinor = calc.minorDiameter / 2;
    const P = Math.max(0.1, config.pitch);
    const halfAngleRad = ((Math.max(5, Math.min(80, config.profileAngle)) / 2) * Math.PI) / 180;
    const halfRoot = Math.min(P * 0.28, calc.radialDepth * Math.tan(halfAngleRad) * 0.35);

    const buildTeethPoints = (isExternal: boolean): Point2D[] => {
      if (!showTeeth) {
        return [
          { z: zFace, r: isExternal ? rMajor : rMinor },
          { z: zThreadEnd, r: isExternal ? rMajor : rMinor },
        ];
      }
      const pts: Point2D[] = [];
      const count = Math.min(140, Math.floor(config.length / P));
      const crestR = isExternal ? rMajor : rMinor;
      const rootR = isExternal ? rMinor : rMajor;

      pts.push({ z: zFace, r: crestR });
      for (let i = 0; i < count; i++) {
        const z0 = zFace - i * P;
        const zMid = z0 - P * 0.5;
        const z1 = z0 - P;
        const zCrestEnd = Math.max(zThreadEnd, z0 - Math.max(0.05, P * 0.12));
        const zRootA = Math.max(zThreadEnd, zMid + halfRoot * 0.4);
        const zRootB = Math.max(zThreadEnd, zMid - halfRoot * 0.4);
        const zNextCrest = Math.max(zThreadEnd, z1 + Math.max(0.05, P * 0.12));

        pts.push({ z: zCrestEnd, r: crestR });
        pts.push({ z: zRootA, r: rootR });
        pts.push({ z: zRootB, r: rootR });
        pts.push({ z: zNextCrest, r: crestR });
      }
      pts.push({ z: zThreadEnd, r: crestR });
      return pts;
    };

    if (config.side === 'external') {
      const teeth = buildTeethPoints(true);
      const polyPts: Point2D[] = [
        { z: zBack, r: bounds.rMin },
        { z: zFace, r: bounds.rMin },
        ...teeth,
        { z: zBack, r: rMajor },
      ];
      return {
        polygons: [polyPts],
        outlinePts: teeth,
      };
    } else {
      // Internal thread: upper wall from rMinor/teeth up to rMaxWall
      const wallTop = rMajor + Math.max(3.5, calc.radialDepth * 2.0);
      const teeth = buildTeethPoints(false);
      const upperWall: Point2D[] = [
        { z: zBack, r: wallTop },
        { z: zFace, r: wallTop },
        ...teeth,
        { z: zBack, r: rMinor },
      ];
      return {
        polygons: [upperWall],
        outlinePts: teeth,
      };
    }
  }, [config, calc, bounds.rMin, showTeeth]);

  const ptsToSvgString = (pts: Point2D[]) =>
    pts
      .map((pt) => {
        const s = transform.toSvg(pt.z, pt.r);
        return `${s.x.toFixed(1)},${s.y.toFixed(1)}`;
      })
      .join(' ');

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (isDragging) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
    }
    // Map client mouse coords into SVG viewBox accounting for zoom/pan
    const normX = ((e.clientX - rect.left) / rect.width) * VB_W;
    const normY = ((e.clientY - rect.top) / rect.height) * VB_H;
    const worldX = (normX - VB_W / 2 - pan.x) / zoom + VB_W / 2;
    const worldY = (normY - VB_H / 2 - pan.y) / zoom + VB_H / 2;
    const cnc = transform.fromSvg(worldX, worldY);
    setHoverCoord({ xDia: cnc.r * 2, z: cnc.z });
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.max(0.6, Math.min(5, Number((z * factor).toFixed(2)))));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const currentPassObj =
    activePassIndex !== null && segments[activePassIndex] ? segments[activePassIndex].pass : null;

  // Grid lines in Z & X
  const zTicks = useMemo(() => {
    const span = bounds.zMax - bounds.zMin;
    const step = span > 100 ? 20 : span > 45 ? 10 : span > 20 ? 5 : 2;
    const ticks: number[] = [];
    const first = Math.ceil(bounds.zMin / step) * step;
    for (let z = first; z <= bounds.zMax; z += step) {
      ticks.push(Number(z.toFixed(2)));
    }
    return ticks;
  }, [bounds]);

  const xTicks = useMemo(() => {
    const spanR = bounds.rMax - bounds.rMin;
    const stepR = spanR > 30 ? 10 : spanR > 12 ? 5 : spanR > 5 ? 2 : 1;
    const ticks: number[] = [];
    const first = Math.ceil(bounds.rMin / stepR) * stepR;
    for (let r = first; r <= bounds.rMax; r += stepR) {
      ticks.push(Number(r.toFixed(2)));
    }
    return ticks;
  }, [bounds]);

  const centerLineY = transform.toSvg(0, 0).y;
  const zZeroX = transform.toSvg(config.zStart, 0).x;

  return (
    <div className="flex flex-col bg-[#0B1120] border border-slate-800 rounded-lg overflow-hidden">
      {/* Top Viewport Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#0F172A] border-b border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-xs font-semibold tracking-wide uppercase text-slate-200 whitespace-nowrap">
            {t.preview.title}
          </h2>
          <span className="text-xs text-slate-400 font-mono tabular-nums truncate">
            {config.side === 'external' ? t.preview.external : t.preview.internal} ·{' '}
            {config.hand === 'right' ? t.preview.right : t.preview.left} · {calc.passes.length}{' '}
            {t.preview.passesWord}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRapids((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
              showRapids
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-slate-800/70 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            {t.preview.rapidsToggle}
          </button>
          <button
            type="button"
            onClick={() => setShowTeeth((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
              showTeeth
                ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                : 'bg-slate-800/70 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            {t.preview.teethToggle}
          </button>

          <div className="h-4 w-px bg-slate-700 mx-0.5" />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(5, Number((z * 1.2).toFixed(2))))}
            title={t.preview.zoomIn}
            className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z / 1.2).toFixed(2))))}
            title={t.preview.zoomOut}
            className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetView}
            title={t.preview.fitView}
            className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main SVG Viewport */}
      <div className="relative w-full h-[360px] bg-[#0B1120] select-none overflow-hidden">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className={`w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-crosshair'}`}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            setIsDragging(false);
            setHoverCoord(null);
          }}
          onWheel={handleWheel}
        >
          <defs>
            <pattern id="stockHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#334155" strokeWidth="1" opacity="0.55" />
            </pattern>
            <linearGradient id="stockGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          <g
            transform={`translate(${VB_W / 2 + pan.x}, ${VB_H / 2 + pan.y}) scale(${zoom}) translate(${-VB_W / 2}, ${-VB_H / 2})`}
          >
            {/* Coordinate grid */}
            {zTicks.map((z) => {
              const sx = transform.toSvg(z, 0).x;
              return (
                <g key={`zg-${z}`}>
                  <line
                    x1={sx}
                    y1={0}
                    x2={sx}
                    y2={VB_H}
                    stroke={Math.abs(z - config.zStart) < 0.01 ? '#38BDF8' : '#1E293B'}
                    strokeWidth={Math.abs(z - config.zStart) < 0.01 ? 1 : 0.75}
                    strokeDasharray={Math.abs(z - config.zStart) < 0.01 ? '4 4' : undefined}
                    opacity={Math.abs(z - config.zStart) < 0.01 ? 0.55 : 0.8}
                  />
                  <text
                    x={sx}
                    y={VB_H - 10}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Z{z}
                  </text>
                </g>
              );
            })}

            {xTicks.map((r) => {
              const sy = transform.toSvg(0, r).y;
              if (sy < 12 || sy > VB_H - 24) return null;
              return (
                <g key={`xg-${r}`}>
                  <line
                    x1={0}
                    y1={sy}
                    x2={VB_W}
                    y2={sy}
                    stroke="#1E293B"
                    strokeWidth="0.75"
                    opacity="0.75"
                  />
                  {r >= 0 && (
                    <text
                      x={8}
                      y={sy + 3}
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      Ø{(r * 2).toFixed(0)}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Spindle Centerline X0 */}
            <line
              x1={0}
              y1={centerLineY}
              x2={VB_W}
              y2={centerLineY}
              stroke="#475569"
              strokeWidth="1.2"
              strokeDasharray="14 4 3 4"
            />
            <text
              x={VB_W - 14}
              y={centerLineY - 6}
              textAnchor="end"
              fill="#94A3B8"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {t.preview.axisLabel}
            </text>

            {/* Z0 Workpiece Face Marker */}
            <text
              x={zZeroX + 4}
              y={18}
              fill="#38BDF8"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              Z0 ({config.zStart})
            </text>

            {/* Workpiece Stock Body */}
            {workpieceGeometry.polygons.map((poly, i) => (
              <g key={`wp-${i}`}>
                <polygon
                  points={ptsToSvgString(poly)}
                  fill="url(#stockGrad)"
                  stroke="#475569"
                  strokeWidth="1.25"
                />
                <polygon
                  points={ptsToSvgString(poly)}
                  fill="url(#stockHatch)"
                  opacity="0.45"
                />
              </g>
            ))}

            {/* Highlighted Thread Teeth Contour */}
            <polyline
              points={ptsToSvgString(workpieceGeometry.outlinePts)}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.4"
            />

            {/* Dimension Callouts: Minor & Major Diameters */}
            {(() => {
              const pMajor = transform.toSvg(config.zStart - config.length * 0.5, calc.majorDiameter / 2);
              const pMinor = transform.toSvg(config.zStart - config.length * 0.5, calc.minorDiameter / 2);
              return (
                <g opacity="0.75">
                  <line
                    x1={transform.toSvg(config.zStart, calc.majorDiameter / 2).x}
                    y1={pMajor.y}
                    x2={transform.toSvg(config.zStart - config.length, calc.majorDiameter / 2).x}
                    y2={pMajor.y}
                    stroke="#10B981"
                    strokeWidth="0.8"
                    strokeDasharray="2 3"
                  />
                  <line
                    x1={transform.toSvg(config.zStart, calc.minorDiameter / 2).x}
                    y1={pMinor.y}
                    x2={transform.toSvg(config.zStart - config.length, calc.minorDiameter / 2).x}
                    y2={pMinor.y}
                    stroke="#F43F5E"
                    strokeWidth="0.8"
                    strokeDasharray="2 3"
                  />
                </g>
              );
            })()}

            {/* All Toolpath Passes */}
            {segments.map((seg) => {
              const isSelected = activePassIndex === seg.passIndex;
              const isPast = activePassIndex !== null && seg.passIndex < activePassIndex;
              const isFinish = seg.pass.type === 'finishing';

              const cutStroke = isSelected
                ? '#FACC15'
                : isFinish
                  ? '#34D399'
                  : isPast
                    ? '#0284C7'
                    : '#38BDF8';

              const cutOpacity =
                activePassIndex === null ? 0.85 : isSelected ? 1 : isPast ? 0.65 : 0.28;

              const a0 = transform.toSvg(seg.approach[0].z, seg.approach[0].r);
              const a1 = transform.toSvg(seg.approach[1].z, seg.approach[1].r);
              const c0 = transform.toSvg(seg.cut[0].z, seg.cut[0].r);
              const c1 = transform.toSvg(seg.cut[1].z, seg.cut[1].r);
              const r1 = transform.toSvg(seg.retract[1].z, seg.retract[1].r);
              const ret1 = transform.toSvg(seg.returnZ[1].z, seg.returnZ[1].r);

              return (
                <g
                  key={`seg-${seg.passIndex}`}
                  onClick={() => {
                    setIsPlaying(false);
                    onSelectPass(seg.passIndex);
                    setPassProgress(0.5);
                  }}
                  className="cursor-pointer"
                >
                  {showRapids && (
                    <g opacity={isSelected ? 0.9 : activePassIndex === null ? 0.32 : 0.16}>
                      <line
                        x1={a0.x}
                        y1={a0.y}
                        x2={a1.x}
                        y2={a1.y}
                        stroke="#F59E0B"
                        strokeWidth={isSelected ? 1.5 : 0.9}
                        strokeDasharray="4 3"
                      />
                      <line
                        x1={c1.x}
                        y1={c1.y}
                        x2={r1.x}
                        y2={r1.y}
                        stroke="#F59E0B"
                        strokeWidth={isSelected ? 1.5 : 0.9}
                        strokeDasharray="4 3"
                      />
                      <line
                        x1={r1.x}
                        y1={r1.y}
                        x2={ret1.x}
                        y2={ret1.y}
                        stroke="#F59E0B"
                        strokeWidth={isSelected ? 1.3 : 0.8}
                        strokeDasharray="2 4"
                      />
                    </g>
                  )}

                  {/* G33 Threading Cut Line */}
                  <line
                    x1={c0.x}
                    y1={c0.y}
                    x2={c1.x}
                    y2={c1.y}
                    stroke={cutStroke}
                    strokeWidth={isSelected ? 2.6 : 1.4}
                    opacity={cutOpacity}
                  />

                  {/* Pass entry point */}
                  <circle
                    cx={c0.x}
                    cy={c0.y}
                    r={isSelected ? 3.5 : 2}
                    fill={cutStroke}
                    opacity={cutOpacity}
                  />
                </g>
              );
            })}

            {/* Animated Threading Insert Tip */}
            {toolTip && (() => {
              const p = transform.toSvg(toolTip.z, toolTip.r);
              const dir = config.side === 'external' ? -1 : 1; // insert points down for external, up for internal
              return (
                <g transform={`translate(${p.x}, ${p.y})`}>
                  {/* Carbide Insert V-profile */}
                  <polygon
                    points={`0,0 ${-9},${dir * 18} ${9},${dir * 18}`}
                    fill="#FACC15"
                    stroke="#0F172A"
                    strokeWidth="1.2"
                  />
                  {/* Toolholder shank */}
                  <rect
                    x={-6}
                    y={dir === -1 ? -34 : 18}
                    width={12}
                    height={16}
                    fill="#64748B"
                    stroke="#0F172A"
                    strokeWidth="1"
                  />
                  <circle cx={0} cy={0} r={3} fill="#EF4444" />
                </g>
              );
            })()}
          </g>
        </svg>

        {/* Top-left Telemetry Overlay HUD */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1 bg-slate-900/90 border border-slate-700/80 rounded px-2.5 py-1.5 text-[11px] font-mono tabular-nums text-slate-200">
          <div className="flex items-center gap-3">
            <span className="text-slate-400">
              {t.preview.majorDia}: <strong className="text-emerald-400">{calc.majorDiameter.toFixed(2)}</strong>
            </span>
            <span className="text-slate-400">
              {t.preview.minorDia}: <strong className="text-rose-400">{calc.minorDiameter.toFixed(2)}</strong>
            </span>
            <span className="text-slate-400">
              {t.preview.depthH}: <strong className="text-sky-400">{calc.radialDepth.toFixed(3)} mm</strong>
            </span>
          </div>
          {hoverCoord && (
            <div className="text-slate-300 border-t border-slate-800 pt-1 mt-0.5">
              {t.preview.cursor}: X <span className="text-sky-300">{hoverCoord.xDia.toFixed(2)}</span> · Z{' '}
              <span className="text-sky-300">{hoverCoord.z.toFixed(2)}</span> mm
            </div>
          )}
        </div>

        {/* Bottom-right Legend */}
        <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-3 bg-slate-900/90 border border-slate-700/80 rounded px-2.5 py-1 text-[11px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-sky-400 inline-block" /> {t.preview.legendRough}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-emerald-400 inline-block" /> {t.preview.legendFinish}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t border-dashed border-amber-400 inline-block" /> G00
          </span>
        </div>
      </div>

      {/* Simulation Playback Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#0F172A] border-t border-slate-800 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (activePassIndex === null) onSelectPass(0);
              setIsPlaying((p) => !p);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium transition-colors whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? t.preview.pause : t.preview.play}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              const prev = activePassIndex === null ? 0 : Math.max(0, activePassIndex - 1);
              onSelectPass(prev);
              setPassProgress(0.45);
            }}
            title={t.preview.prevPass}
            className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              const next =
                activePassIndex === null
                  ? 0
                  : Math.min(segments.length - 1, activePassIndex + 1);
              onSelectPass(next);
              setPassProgress(0.45);
            }}
            title={t.preview.nextPass}
            className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onSelectPass(null);
              setPassProgress(0);
            }}
            title={t.preview.resetSim}
            className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Pass Scrubber */}
        <div className="flex items-center gap-3 flex-1 min-w-[180px] max-w-sm">
          <input
            type="range"
            min={0}
            max={Math.max(0, segments.length - 1)}
            value={activePassIndex ?? 0}
            onChange={(e) => {
              setIsPlaying(false);
              onSelectPass(Number(e.target.value));
              setPassProgress(0.45);
            }}
            className="w-full accent-sky-500 cursor-pointer"
          />
          <span className="font-mono tabular-nums text-slate-300 whitespace-nowrap">
            {activePassIndex !== null
              ? `${activePassIndex + 1}/${segments.length}`
              : `${t.preview.allPasses} (${segments.length})`}
          </span>
        </div>

        {/* Active pass live telemetry + speed */}
        <div className="flex items-center gap-3 shrink-0">
          {currentPassObj && (
            <div className="font-mono tabular-nums text-amber-300 whitespace-nowrap">
              X={currentPassObj.xDiameter.toFixed(3)} · ap={currentPassObj.radialIncrement.toFixed(3)}
            </div>
          )}
          <div className="flex items-center bg-slate-800 rounded p-0.5 border border-slate-700">
            {[0.5, 1, 2].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSimSpeed(sp)}
                className={`px-2 py-0.5 text-[11px] font-mono rounded transition-colors ${
                  simSpeed === sp ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
