export type ControllerType = 'fanuc' | 'siemens' | 'heidenhain';

export type CycleMode = 'g33' | 'g76';

export type ThreadProfile = 'metric' | 'whitworth' | 'trapezoidal' | 'custom';

export type ThreadSide = 'external' | 'internal';

export type ThreadHand = 'right' | 'left';

export type InfeedMethod = 'degressive' | 'constant' | 'flank';

export interface ThreadConfig {
  programName: string;
  controller: ControllerType;
  cycleMode: CycleMode;
  profile: ThreadProfile;
  side: ThreadSide;
  hand: ThreadHand;

  // Geometry
  diameter: number; // Nominal diameter D (mm)
  pitch: number; // Thread pitch P (mm) - supports arbitrary decimals
  starts: number; // Number of starts (1 = single, 2+ = multi-start)
  length: number; // Thread length L (mm)
  zStart: number; // Z coordinate where thread starts (usually 0)
  leadIn: number; // Approach allowance in Z before Z0 (mm, positive)
  leadOut: number; // Pull-out / runout distance at end (mm)
  chamferPullout: boolean; // Pull out at 45° chamfer vs straight X retract

  // Custom / Profile geometry
  profileAngle: number; // Degrees (60 metric, 55 whitworth, 30 trap, custom)
  customDepthOverride: boolean;
  customDepth: number; // Radial depth h (mm)

  // Cutting & spindle
  spindleRpm: number; // S (RPM)
  firstPassDepth: number; // ap1 / Q1 (mm on radius)
  minPassDepth: number; // Qmin (mm on radius)
  springPasses: number; // Number of zero-depth finishing passes
  infeedMethod: InfeedMethod;
  infeedAngle: number; // Flank angle in degrees (e.g. 29.5° for 60° thread)
  xClearance: number; // Radial clearance above nominal diameter (mm)
  toolNumber: string; // e.g. "0101" or "T1"
  coolant: boolean;
}

export interface GCodeOptions {
  includeLineNumbers: boolean;
  includeComments: boolean;
  fanucG33Code: 'G33' | 'G32';
  fanucG76Format: '2-line' | '1-line';
  siemensCycleFormat: 'G76-ISO' | 'CYCLE97';
  heidenhainCycleFormat: 'G76' | 'G31';
}

export interface ThreadPass {
  passNumber: number;
  startIndex: number; // 1-based start index for multi-start
  type: 'roughing' | 'finishing';
  radialIncrement: number; // ap for this pass (mm)
  cumulativeDepth: number; // total depth from start surface (mm)
  xDiameter: number; // target X coordinate (diameter, mm)
  zStartPass: number; // Z start coordinate including lead-in and flank shift
  zEndPass: number; // Z end coordinate
  gcodeLineIndex?: number; // maps pass to generated G-code line for live simulation
}

export interface ThreadWarning {
  severity: 'warning' | 'error';
  message: string;
}

export interface ThreadCalculation {
  radialDepth: number; // h (mm)
  majorDiameter: number; // D (mm)
  minorDiameter: number; // d3 / D1 (mm)
  pitchDiameter: number; // d2 (mm)
  xStartSurface: number; // X where material surface starts (D for ext, bore for int)
  xFinal: number; // Final X target diameter
  xClear: number; // Safe retract X diameter
  lead: number; // P * starts (mm/rev)
  feedRateMmMin: number; // S * lead (mm/min)
  cuttingSpeedMMin: number; // pi * D * S / 1000 (m/min)
  recommendedLeadIn: number; // Recommended Z acceleration allowance (mm)
  passes: ThreadPass[];
  roughingCount: number;
  finishingCount: number;
  warnings: ThreadWarning[];
  gcodeLines: GCodeLine[];
  gcodeText: string;
}

export interface GCodeLine {
  lineNumber: number;
  text: string;
  passNumber?: number; // linked pass for live simulation highlight
}

export interface ThreadTemplate {
  id: string;
  name: string;
  category: 'standard' | 'special' | 'custom';
  description: string;
  updatedAt: string;
  config: ThreadConfig;
}
