import React, { useState, useMemo } from 'react';
import * as d3 from 'd3';
import { playSound } from '../utils/audio';
import { LineChart, Users, TrendingUp, RefreshCw, Calendar, Eye, ZoomIn } from 'lucide-react';

interface TrendPoint {
  dayName: string;
  players: number; // in thousands
}

interface GameTrendData {
  gameId: string;
  gameTitle: string;
  color: string;
  gradientStart: string;
  gradientStop: string;
  trends: TrendPoint[];
}

const GENERATED_TRENDS: GameTrendData[] = [
  {
    gameId: 'elden-ring',
    gameTitle: 'Elden Ring',
    color: '#a855f7', // Purple-500
    gradientStart: 'rgba(168, 85, 247, 0.4)',
    gradientStop: 'rgba(168, 85, 247, 0)',
    trends: [
      { dayName: 'Mon', players: 410 },
      { dayName: 'Tue', players: 430 },
      { dayName: 'Wed', players: 395 },
      { dayName: 'Thu', players: 460 },
      { dayName: 'Fri', players: 540 },
      { dayName: 'Sat', players: 680 },
      { dayName: 'Sun', players: 710 },
    ]
  },
  {
    gameId: 'baldurs-gate-3',
    gameTitle: "Baldur's Gate 3",
    color: '#ef4444', // Red-500
    gradientStart: 'rgba(239, 68, 68, 0.4)',
    gradientStop: 'rgba(239, 68, 68, 0)',
    trends: [
      { dayName: 'Mon', players: 320 },
      { dayName: 'Tue', players: 310 },
      { dayName: 'Wed', players: 340 },
      { dayName: 'Thu', players: 390 },
      { dayName: 'Fri', players: 450 },
      { dayName: 'Sat', players: 590 },
      { dayName: 'Sun', players: 615 },
    ]
  },
  {
    gameId: 'cyberpunk-2077',
    gameTitle: 'Cyberpunk 2077',
    color: '#eab308', // Yellow-500
    gradientStart: 'rgba(234, 179, 8, 0.4)',
    gradientStop: 'rgba(234, 179, 8, 0)',
    trends: [
      { dayName: 'Mon', players: 180 },
      { dayName: 'Tue', players: 205 },
      { dayName: 'Wed', players: 220 },
      { dayName: 'Thu', players: 210 },
      { dayName: 'Fri', players: 310 },
      { dayName: 'Sat', players: 415 },
      { dayName: 'Sun', players: 440 },
    ]
  },
  {
    gameId: 'minecraft',
    gameTitle: 'Minecraft',
    color: '#22c55e', // Green-500
    gradientStart: 'rgba(34, 197, 94, 0.4)',
    gradientStop: 'rgba(34, 197, 94, 0)',
    trends: [
      { dayName: 'Mon', players: 620 },
      { dayName: 'Tue', players: 590 },
      { dayName: 'Wed', players: 610 },
      { dayName: 'Thu', players: 630 },
      { dayName: 'Fri', players: 710 },
      { dayName: 'Sat', players: 840 },
      { dayName: 'Sun', players: 890 },
    ]
  },
  {
    gameId: 'apex-legends',
    gameTitle: 'Apex Legends',
    color: '#06b6d4', // Cyan-500
    gradientStart: 'rgba(6, 182, 212, 0.4)',
    gradientStop: 'rgba(6, 182, 212, 0)',
    trends: [
      { dayName: 'Mon', players: 500 },
      { dayName: 'Tue', players: 480 },
      { dayName: 'Wed', players: 530 },
      { dayName: 'Thu', players: 510 },
      { dayName: 'Fri', players: 610 },
      { dayName: 'Sat', players: 730 },
      { dayName: 'Sun', players: 760 },
    ]
  }
];

export const ActiveTrendsChart: React.FC = () => {
  // Toggle selection states
  const [selectedGames, setSelectedGames] = useState<Record<string, boolean>>({
    'elden-ring': true,
    'baldurs-gate-3': true,
    'cyberpunk-2077': false,
    'minecraft': true,
    'apex-legends': false,
  });

  // Highlighted line on hover
  const [hoveredGameId, setHoveredGameId] = useState<string | null>(null);

  // Focus value for interactive tooltip coordinate
  const [focusedPoint, setFocusedPoint] = useState<{
    gameTitle: string;
    color: string;
    dayName: string;
    players: number;
    x: number;
    y: number;
  } | null>(null);

  // Randomize values command for dynamic visual updates
  const [fluctuateOffset, setFluctuateOffset] = useState<number>(0);

  const toggleGame = (id: string) => {
    playSound('click');
    setSelectedGames(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
    setFocusedPoint(null);
  };

  const handleFluctuate = () => {
    playSound('quest');
    setFluctuateOffset(prev => prev + 1);
    setFocusedPoint(null);
  };

  // Process selected datasets dynamically
  const activeDatasets = useMemo(() => {
    return GENERATED_TRENDS.filter(g => selectedGames[g.gameId]).map(g => {
      // Modify values based on fluctuate offset for simulated fluctuation feel
      const seed = g.gameId.charCodeAt(0) + fluctuateOffset;
      const modifiedTrends = g.trends.map((pt, index) => {
        const sinWave = Math.sin((index + seed) * 1.5) * 45;
        const offsetVal = Math.round(sinWave);
        const nextVal = Math.max(50, pt.players + offsetVal);
        return {
          ...pt,
          players: nextVal
        };
      });
      return {
        ...g,
        trends: modifiedTrends
      };
    });
  }, [selectedGames, fluctuateOffset]);

  // Dimensions of SVG canvas
  const width = 680;
  const height = 320;
  const padding = { top: 30, right: 40, bottom: 40, left: 55 };

  // Generate scales mathematically using D3
  const xScale = useMemo(() => {
    return d3.scalePoint()
      .domain(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
      .range([padding.left, width - padding.right]);
  }, [width, padding.left, padding.right]);

  const yScale = useMemo(() => {
    const maxVal = (activeDatasets.length > 0 
      ? d3.max(activeDatasets.flatMap(g => g.trends.map(pt => pt.players))) 
      : 1000) as number || 1000;
    
    return d3.scaleLinear()
      .domain([0, Math.ceil((maxVal + 100) / 100) * 100])
      .range([height - padding.bottom, padding.top]);
  }, [activeDatasets, height, padding.bottom, padding.top]);

  // Grid tick definitions
  const yTicks = yScale.ticks(5);
  const xTicks = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // D3 Path generator
  const lineGenerator = useMemo(() => {
    return d3.line<TrendPoint>()
      .x(d => xScale(d.dayName) || 0)
      .y(d => yScale(d.players))
      .curve(d3.curveMonotoneX); // Smooth organic curves
  }, [xScale, yScale]);

  // D3 Area filled generator
  const areaGenerator = useMemo(() => {
    return d3.area<TrendPoint>()
      .x(d => xScale(d.dayName) || 0)
      .y0(height - padding.bottom)
      .y1(d => yScale(d.players))
      .curve(d3.curveMonotoneX);
  }, [xScale, yScale, height, padding.bottom]);

  return (
    <div className="bg-slate-900 border border-slate-850 rounded-xl p-5 shadow-xl relative overflow-hidden">
      {/* Background glow flares */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-44 h-44 bg-gradient-to-tr from-cyan-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 mb-4 gap-3 relative z-10">
        <div className="space-y-0.5">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2 font-sans md:text-base">
            <TrendingUp className="w-4 h-4 text-indigo-400" /> ACTIVE GAMER TREND ANALYTICS
          </h3>
          <p className="text-xs text-slate-400 font-mono">
            Direct telemetry measuring daily active player volumes (K) for elite sandbox & battle-arena systems.
          </p>
        </div>

        <button 
          onClick={handleFluctuate}
          className="bg-slate-950 hover:bg-slate-850 hover:border-slate-705 border border-slate-850 text-[10px] text-slate-300 font-mono font-black uppercase tracking-wider px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer select-none transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <RefreshCw className="w-3 h-3 text-indigo-400" /> Recalculate Node
        </button>
      </div>

      {/* Selector Filter badgelist */}
      <div className="flex flex-wrap gap-2 mb-4 relative z-10">
        {GENERATED_TRENDS.map(g => {
          const isSelected = selectedGames[g.gameId];
          return (
            <button
              key={g.gameId}
              onClick={() => toggleGame(g.gameId)}
              onMouseEnter={() => playSound('hover')}
              className={`px-3 py-1.5 rounded-lg border text-[10px] font-mono font-bold uppercase transition-all flex items-center gap-2 cursor-pointer select-none ${
                isSelected 
                  ? 'bg-slate-950 text-white shadow-md' 
                  : 'bg-slate-950/40 text-slate-400 border-slate-850 hover:border-slate-700 hover:text-slate-300'
              }`}
              style={isSelected ? { borderColor: `${g.color}50` } : undefined}
            >
              <span className="w-2 h-2 rounded-full block shrink-0" style={{ backgroundColor: isSelected ? g.color : '#475569' }} />
              <span>{g.gameTitle}</span>
              <span className="text-[8px] opacity-70">({isSelected ? 'ON' : 'OFF'})</span>
            </button>
          );
        })}
      </div>

      {/* SVG Canvas Area */}
      <div className="bg-slate-950/60 border border-slate-850/70 rounded-xl p-3 relative">
        {activeDatasets.length === 0 ? (
          <div className="h-[280px] flex flex-col items-center justify-center text-center p-8 space-y-3">
            <LineChart className="w-10 h-10 text-slate-600 animate-pulse" />
            <h4 className="font-bold text-slate-400 font-mono text-xs uppercase tracking-wider">ALL TREND LABELS STANDBY</h4>
            <p className="text-slate-500 text-[11px] max-w-sm">Please toggle at least one gaming title above to render the live D3 comparative vector line curves.</p>
          </div>
        ) : (
          <div className="overflow-x-auto scroller-minimal">
            <div className="min-w-[620px]">
              <svg 
                viewBox={`0 0 ${width} ${height}`} 
                className="w-full h-auto text-slate-500 select-none overflow-visible"
              >
                {/* Gradients Definitions */}
                <defs>
                  {GENERATED_TRENDS.map(g => (
                    <linearGradient key={g.gameId} id={`grad-${g.gameId}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={g.color} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={g.color} stopOpacity={0.0} />
                    </linearGradient>
                  ))}
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Y-Axis Horizontal Grid Lines */}
                {yTicks.map((tick, i) => {
                  const y = yScale(tick);
                  return (
                    <g key={i} className="opacity-40">
                      <line 
                        x1={padding.left} 
                        y1={y} 
                        x2={width - padding.right} 
                        y2={y} 
                        className="stroke-slate-800/80" 
                        strokeWidth={1}
                        strokeDasharray="4 4"
                      />
                      <text 
                        className="fill-slate-500 font-mono text-[9px] font-semibold text-right" 
                        x={padding.left - 10} 
                        y={y + 3.5}
                        textAnchor="end"
                      >
                        {tick}K
                      </text>
                    </g>
                  );
                })}

                {/* X-Axis Vertical Day Name Lines */}
                {xTicks.map((tick, i) => {
                  const x = xScale(tick) || 0;
                  return (
                    <g key={i}>
                      <line 
                        x1={x} 
                        y1={padding.top} 
                        x2={x} 
                        y2={height - padding.bottom} 
                        className="stroke-slate-900/50" 
                        strokeWidth={1}
                      />
                      <text 
                        className="fill-slate-400 font-mono text-[9.5px] font-bold" 
                        x={x} 
                        y={height - padding.bottom + 17}
                        textAnchor="middle"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* Drawn Area fill paths */}
                {activeDatasets.map((g) => {
                  const areaPath = areaGenerator(g.trends) || '';
                  return (
                    <path 
                      key={`area-${g.gameId}`}
                      d={areaPath}
                      fill={`url(#grad-${g.gameId})`}
                      className="transition-all duration-300 pointer-events-none"
                    />
                  );
                })}

                {/* Drawn Sharp Stroke Segment Curves */}
                {activeDatasets.map((g) => {
                  const isHovered = hoveredGameId === g.gameId;
                  const linePath = lineGenerator(g.trends) || '';
                  return (
                    <path 
                      key={`line-${g.gameId}`}
                      d={linePath}
                      fill="none"
                      stroke={g.color}
                      strokeWidth={isHovered ? 4.5 : 2.5}
                      className="transition-all duration-200 cursor-pointer pointer-events-auto"
                      style={{ filter: isHovered ? 'url(#glow)' : undefined }}
                      onMouseEnter={() => {
                        setHoveredGameId(g.gameId);
                        playSound('hover');
                      }}
                      onMouseLeave={() => setHoveredGameId(null)}
                    />
                  );
                })}

                {/* Interactive coordinate points circles */}
                {activeDatasets.map((g) => {
                  const isHovered = hoveredGameId === g.gameId;
                  return g.trends.map((pt, idx) => {
                    const cx = xScale(pt.dayName) || 0;
                    const cy = yScale(pt.players);
                    const isFocused = focusedPoint && focusedPoint.gameTitle === g.gameTitle && focusedPoint.dayName === pt.dayName;

                    return (
                      <g key={`${g.gameId}-${idx}`} className="cursor-pointer">
                        {/* Hidden fat hover trigger radius */}
                        <circle 
                          cx={cx} 
                          cy={cy} 
                          r={14} 
                          className="fill-transparent"
                          onMouseEnter={() => {
                            setHoveredGameId(g.gameId);
                            setFocusedPoint({
                              gameTitle: g.gameTitle,
                              color: g.color,
                              dayName: pt.dayName,
                              players: pt.players,
                              x: cx,
                              y: cy
                            });
                            playSound('click');
                          }}
                        />
                        {/* Visible circle outline dot */}
                        <circle 
                          cx={cx} 
                          cy={cy} 
                          r={isFocused ? 6.5 : (isHovered ? 4.5 : 3.5)} 
                          fill="#0b0f19"
                          stroke={g.color}
                          strokeWidth={isFocused ? 3 : 2}
                          className="transition-all duration-150 pointer-events-none"
                        />
                        {isFocused && (
                          <circle 
                            cx={cx} 
                            cy={cy} 
                            r={11} 
                            stroke={g.color}
                            strokeWidth={1}
                            className="fill-transparent stroke-indigo-400 animate-ping opacity-60 pointer-events-none"
                          />
                        )}
                      </g>
                    );
                  });
                })}

                {/* Vertical slider anchor line on hovered focus point */}
                {focusedPoint && (
                  <line 
                    x1={focusedPoint.x} 
                    y1={padding.top} 
                    x2={focusedPoint.x} 
                    y2={height - padding.bottom}
                    className="stroke-indigo-500/25 pointer-events-none"
                    strokeWidth={1}
                  />
                )}
              </svg>
            </div>
          </div>
        )}

        {/* Dynamic coordinate Tooltip card layout */}
        {focusedPoint && (
          <div 
            className="absolute bg-slate-950/95 border border-slate-800 rounded-xl p-3 shadow-2xl pointer-events-none z-20 space-y-1 backdrop-blur-md animate-fade-in"
            style={{
              left: `${Math.min(width - 150, Math.max(16, focusedPoint.x - 65))}px`,
              top: `${Math.min(height - 110, Math.max(12, focusedPoint.y - 75))}px`
            }}
          >
            <div className="flex items-center gap-1.5 text-[8.5px] font-mono uppercase text-slate-400 font-extrabold tracking-widest leading-none">
              <Calendar className="w-3 h-3 text-indigo-400" /> {focusedPoint.dayName} TREND DATA
            </div>
            <h5 className="text-[10px] uppercase font-black tracking-tight" style={{ color: focusedPoint.color }}>
              {focusedPoint.gameTitle}
            </h5>
            <div className="flex items-baseline gap-1 mt-0.5 font-mono">
              <span className="text-sm font-black text-white leading-none">{focusedPoint.players.toLocaleString()}K</span>
              <span className="text-[8px] text-slate-400 uppercase font-bold">Active Cores</span>
            </div>
          </div>
        )}
      </div>

      {/* Analytics Insights Dashboard Footer Bar */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/40 border border-slate-850/80 rounded-xl p-3.5 text-xs text-slate-300 font-mono">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-950/55 p-1.5 shrink-0 flex items-center justify-center border border-indigo-500/10">
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <span className="text-[9px] block text-slate-500 font-extrabold uppercase leading-none">PEAK LOAD SUM</span>
            <b className="text-white">
              {activeDatasets.length > 0 
                ? (d3.max(activeDatasets.flatMap(g => g.trends.map(pt => pt.players))) || 0).toLocaleString() + 'K'
                : '0K'
              }
            </b>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-950/55 p-1.5 shrink-0 flex items-center justify-center border border-emerald-500/10">
            <Eye className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <span className="text-[9px] block text-slate-500 font-extrabold uppercase leading-none">AVG ENGAGEMENT</span>
            <b className="text-white">
              {activeDatasets.length > 0
                ? Math.round((d3.mean(activeDatasets.flatMap(g => g.trends.map(pt => pt.players))) || 0)).toLocaleString() + 'K'
                : '0K'
              }
            </b>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-950/55 p-1.5 shrink-0 flex items-center justify-center border border-amber-500/10">
            <ZoomIn className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <span className="text-[9px] block text-slate-500 font-extrabold uppercase leading-none">MONITORED SCOPE</span>
            <b className="text-white uppercase">7-Day Cycle</b>
          </div>
        </div>
      </div>
    </div>
  );
};
