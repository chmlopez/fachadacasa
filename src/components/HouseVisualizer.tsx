import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AppState, TextureId } from '../types';
import { SURFACES } from '../data/architecturalData';

interface HouseVisualizerProps {
  state: AppState;
  onChangeSurface: (id: string, config: { color?: string; texture?: TextureId; textureOpacity?: number; textureScale?: number }) => void;
  onSelectSurface: (id: string) => void;
}

// Helper to darken colors for realistic 3D depth shadows (recesses, sides)
export function shadeColor(color: string, percent: number): string {
  if (!color.startsWith('#')) return color;
  const f = parseInt(color.slice(1), 16);
  const t = percent < 0 ? 0 : 255;
  const p = percent < 0 ? percent * -1 : percent;
  const R = f >> 16;
  const G = (f >> 8) & 0x00ff;
  const B = f & 0x0000ff;
  return `#${(
    0x1000000 +
    (Math.round((t - R) * p) + R) * 0x10000 +
    (Math.round((t - G) * p) + G) * 0x100 +
    (Math.round((t - B) * p) + B)
  )
    .toString(16)
    .slice(1)}`;
}

export const HouseVisualizer: React.FC<HouseVisualizerProps> = ({
  state,
  onChangeSurface,
  onSelectSurface,
}) => {
  const { surfaces, activeSurfaceId, lightingMode, showGrid, intensityOfLights } = state;
  const [hoveredSurfaceId, setHoveredSurfaceId] = useState<string | null>(null);

  // Get current color/texture configuration for a surface
  const getSurfaceConfig = (id: string) => {
    return surfaces[id] || { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 };
  };

  // Build style for interactive walls
  const getWallStyle = (id: string, darkFactor: number = 0) => {
    const config = getSurfaceConfig(id);
    const baseColor = config.color;
    const finalColor = darkFactor !== 0 ? shadeColor(baseColor, darkFactor) : baseColor;
    return {
      fill: finalColor,
      transition: 'fill 0.4s ease',
    };
  };

  // Render a wall layer with its solid color + optional texture overlay
  const renderWallPolygon = (
    id: string,
    points: string,
    name: string,
    darkFactor: number = 0
  ) => {
    const config = getSurfaceConfig(id);
    const isSelected = activeSurfaceId === id;
    const isHovered = hoveredSurfaceId === id;

    // Use specific filter for Stucco texture, or none
    const filterValue = config.texture === 'stucco' ? 'url(#stucco-filter)' : undefined;

    return (
      <g
        className="cursor-pointer"
        onMouseEnter={() => setHoveredSurfaceId(id)}
        onMouseLeave={() => setHoveredSurfaceId(null)}
        onClick={() => onSelectSurface(id)}
        id={`surface-group-${id}`}
      >
        {/* Solid Color Base Wall */}
        <polygon
          points={points}
          style={getWallStyle(id, darkFactor)}
          filter={filterValue}
        />

        {/* Texture Overlay (if any, except stucco which is a filter) */}
        {config.texture !== 'none' && config.texture !== 'stucco' && (
          <polygon
            points={points}
            fill={`url(#pattern-${config.texture})`}
            style={{
              mixBlendMode: 'multiply',
              opacity: config.textureOpacity,
              transition: 'opacity 0.4s ease',
            }}
          />
        )}

        {/* Selection / Hover Indicator Outline */}
        <polygon
          points={points}
          fill="none"
          stroke={isSelected ? '#F59E0B' : isHovered ? '#FBBF24' : 'none'}
          strokeWidth={isSelected ? '3' : '2'}
          strokeDasharray={isSelected ? 'none' : '4 4'}
          className="transition-all duration-200"
          style={{ pointerEvents: 'none' }}
        />
      </g>
    );
  };

  // Wall Lamp Coordinates
  const lamps = [
    { id: 'lamp1', cx: 125, cy: 250, label: 'Luz PB Izq' },
    { id: 'lamp2', cx: 308, cy: 250, label: 'Luz PB Der' },
    { id: 'lamp3', cx: 174, cy: 125, label: 'Luz PA Izq' },
    { id: 'lamp4', cx: 308, cy: 125, label: 'Luz PA Der' },
    { id: 'lamp5', cx: 462, cy: 252, label: 'Luz Columna Izq' },
    { id: 'lamp6', cx: 558, cy: 252, label: 'Luz Columna Der' },
  ];

  return (
    <div className="relative w-full aspect-[1.66] bg-zinc-900 rounded-none overflow-hidden border border-zinc-800">
      {/* Blueprint Grid Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none"
           style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

      {/* Interactive Tooltip showing hovered wall */}
      {hoveredSurfaceId && (
        <div className="absolute top-6 left-6 z-20 bg-zinc-950/95 backdrop-blur border border-zinc-800 text-zinc-100 text-[11px] px-3.5 py-2 rounded-none shadow-xl font-mono tracking-wide animate-fade-in">
          <span className="text-zinc-500 uppercase text-[9px] block font-bold tracking-widest mb-1">SUPERFICIE APUNTADA</span>
          <span className="font-bold text-white">
            {SURFACES.find((s) => s.id === hoveredSurfaceId)?.name || hoveredSurfaceId}
          </span>
          <span className="text-amber-400 font-bold ml-2">
            ({getSurfaceConfig(hoveredSurfaceId).color.toUpperCase()})
          </span>
        </div>
      )}



      {/* Main Drawing SVG */}
      <svg
        id="facade-svg"
        viewBox="0 0 1000 600"
        className="w-full h-full select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* DEFINITIONS OF PATTERNS, SHADERS, AND FILTERS */}
        <defs>
          {/* 1. Brick Pattern */}
          <pattern
            id="pattern-brick"
            width="40"
            height="20"
            patternUnits="userSpaceOnUse"
            patternTransform={`scale(${getSurfaceConfig(activeSurfaceId).textureScale})`}
          >
            <rect width="40" height="20" fill="none" />
            <path
              d="M 0 0 L 40 0 M 0 10 L 40 10 M 10 0 L 10 10 M 30 10 L 30 20 M 0 20 L 40 20 M 30 0 L 30 10 M 10 10 L 10 20"
              stroke="#1C1917"
              strokeWidth="0.8"
              strokeOpacity="0.4"
              fill="none"
            />
            <path
              d="M 0 1 L 40 1 M 0 11 L 40 11"
              stroke="#FFFFFF"
              strokeWidth="0.5"
              strokeOpacity="0.15"
              fill="none"
            />
          </pattern>

          {/* 2. Vertical Wood Siding Pattern */}
          <pattern
            id="pattern-vertical_wood"
            width="12"
            height="60"
            patternUnits="userSpaceOnUse"
            patternTransform={`scale(${getSurfaceConfig(activeSurfaceId).textureScale})`}
          >
            <rect width="12" height="60" fill="none" />
            {/* Soft shadow edge on left */}
            <rect x="0" y="0" width="1" height="60" fill="#000000" fillOpacity="0.25" />
            {/* Soft highlight on right */}
            <rect x="1" y="0" width="1" height="60" fill="#FFFFFF" fillOpacity="0.1" />
            {/* Inner wood grain detail lines */}
            <line x1="4" y1="0" x2="4" y2="60" stroke="#000000" strokeWidth="0.4" strokeOpacity="0.12" />
            <line x1="8" y1="0" x2="8" y2="60" stroke="#FFFFFF" strokeWidth="0.4" strokeOpacity="0.08" />
          </pattern>

          {/* 3. Modern Concrete Panels */}
          <pattern
            id="pattern-concrete"
            width="120"
            height="60"
            patternUnits="userSpaceOnUse"
            patternTransform={`scale(${getSurfaceConfig(activeSurfaceId).textureScale})`}
          >
            <rect width="120" height="60" fill="none" />
            {/* Panel seams */}
            <rect
              x="0"
              y="0"
              width="120"
              height="60"
              fill="none"
              stroke="#000000"
              strokeWidth="1.2"
              strokeOpacity="0.3"
            />
            <rect
              x="1"
              y="1"
              width="118"
              height="58"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="0.6"
              strokeOpacity="0.15"
            />
            {/* Four circular tie holes in the corners */}
            <circle cx="10" cy="10" r="3" fill="#000000" fillOpacity="0.4" />
            <circle cx="10" cy="10" r="1.5" fill="#1C1917" fillOpacity="0.6" />
            <circle cx="10" cy="10" r="1" fill="#FFFFFF" fillOpacity="0.15" />

            <circle cx="110" cy="10" r="3" fill="#000000" fillOpacity="0.4" />
            <circle cx="110" cy="10" r="1.5" fill="#1C1917" fillOpacity="0.6" />

            <circle cx="10" cy="50" r="3" fill="#000000" fillOpacity="0.4" />
            <circle cx="10" cy="50" r="1.5" fill="#1C1917" fillOpacity="0.6" />

            <circle cx="110" cy="50" r="3" fill="#000000" fillOpacity="0.4" />
            <circle cx="110" cy="50" r="1.5" fill="#1C1917" fillOpacity="0.6" />

            {/* Subtle concrete speckles */}
            <circle cx="45" cy="22" r="0.8" fill="#000000" fillOpacity="0.15" />
            <circle cx="85" cy="40" r="1" fill="#000000" fillOpacity="0.12" />
            <circle cx="28" cy="45" r="0.6" fill="#000000" fillOpacity="0.18" />
            <circle cx="95" cy="18" r="0.8" fill="#FFFFFF" fillOpacity="0.15" />
          </pattern>

          {/* 4. Slate Stone Wall Pattern */}
          <pattern
            id="pattern-slate_stone"
            width="80"
            height="40"
            patternUnits="userSpaceOnUse"
            patternTransform={`scale(${getSurfaceConfig(activeSurfaceId).textureScale})`}
          >
            <rect width="80" height="40" fill="none" />
            {/* Irregular horizontal layers */}
            <path
              d="M 0 0 L 80 0 M 0 10 L 80 10 M 0 20 L 80 20 M 0 30 L 80 30 M 0 40 L 80 40"
              stroke="#000000"
              strokeWidth="0.8"
              strokeOpacity="0.4"
            />
            {/* Vertical slate splits */}
            <path
              d="M 25 0 L 25 10 M 60 0 L 60 10 M 15 10 L 15 20 M 45 10 L 45 20 M 70 10 L 70 20 M 35 20 L 35 30 M 55 20 L 55 30 M 10 30 L 10 40 M 50 30 L 50 40 M 75 30 L 75 40"
              stroke="#000000"
              strokeWidth="0.8"
              strokeOpacity="0.4"
            />
            {/* White relief highlights */}
            <path
              d="M 0 2 L 80 2 M 0 12 L 80 12 M 0 22 L 80 22 M 0 32 L 80 32"
              stroke="#FFFFFF"
              strokeWidth="0.5"
              strokeOpacity="0.1"
            />
          </pattern>

          {/* 5. Irregular Natural Stone Pattern */}
          <pattern
            id="pattern-natural_stone"
            width="120"
            height="90"
            patternUnits="userSpaceOnUse"
            patternTransform={`scale(${getSurfaceConfig(activeSurfaceId).textureScale})`}
          >
            <rect width="120" height="90" fill="none" />
            {/* Stone shapes path */}
            <path
              d="M 0 0 L 35 0 L 35 25 L 0 25 Z M 35 0 L 85 0 L 85 35 L 35 35 Z M 85 0 L 120 0 L 120 30 L 85 30 Z M 0 25 L 45 25 L 45 55 L 0 55 Z M 45 35 L 90 35 L 90 60 L 45 60 Z M 90 30 L 120 30 L 120 55 L 90 55 Z M 0 55 L 30 55 L 30 90 L 0 90 Z M 30 55 L 75 55 L 75 90 L 30 90 Z M 75 60 L 120 60 L 120 90 L 75 90 Z"
              stroke="#1C1917"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeOpacity="0.35"
              fill="none"
            />
            <path
              d="M 2 2 L 33 2 M 37 2 L 83 2 M 2 27 L 43 27 M 47 37 L 88 37 M 32 57 L 73 57"
              stroke="#FFFFFF"
              strokeWidth="0.8"
              strokeOpacity="0.15"
              fill="none"
            />
          </pattern>

          {/* 6. Procedural Stucco/Plaster bump map filter */}
          <filter id="stucco-filter" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" result="noise" />
            <feColorMatrix type="matrix" values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.12 0" result="coloredNoise" />
            <feBlend mode="multiply" in="SourceGraphic" in2="coloredNoise" />
          </filter>

          {/* 7. Sky Gradients */}
          <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4D7E6" />
            <stop offset="60%" stopColor="#E2ECF5" />
            <stop offset="100%" stopColor="#EEF4F8" />
          </linearGradient>

          <linearGradient id="sky-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B1F38" />
            <stop offset="30%" stopColor="#4A1C50" />
            <stop offset="60%" stopColor="#B83B5E" />
            <stop offset="85%" stopColor="#E26D5C" />
            <stop offset="100%" stopColor="#F9A03F" />
          </linearGradient>

          <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="50%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          {/* 8. Light Cone Gradients (Wall sconces) */}
          <linearGradient id="light-cone-up" x1="0.5" y1="1" x2="0.5" y2="0">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.8" />
            <stop offset="30%" stopColor="#FBBF24" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#FCD34D" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FCD34D" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="light-cone-down" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.8" />
            <stop offset="30%" stopColor="#FBBF24" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#FCD34D" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FCD34D" stopOpacity="0" />
          </linearGradient>

          {/* 9. Radial Bulb Glow */}
          <radialGradient id="bulb-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="20%" stopColor="#FEE2E2" />
            <stop offset="60%" stopColor="#FBBF24" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
          </radialGradient>

          {/* 10. Window reflection/glass shader */}
          <linearGradient id="glass-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C4E0E5" stopOpacity="0.75" />
            <stop offset="40%" stopColor="#C4E0E5" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#4CA1AF" stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id="glass-sunset-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F9A03F" stopOpacity="0.6" />
            <stop offset="40%" stopColor="#B83B5E" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#4A1C50" stopOpacity="0.8" />
          </linearGradient>

          <linearGradient id="glass-night-glow" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="100%" stopColor="#FFB300" />
          </linearGradient>
        </defs>

        {/* ======================================================== */}
        {/* BACKGROUND LAYER: SKY, STARS, HILLS                     */}
        {/* ======================================================== */}
        <rect
          width="1000"
          height="410"
          fill={
            lightingMode === 'day'
              ? 'url(#sky-day)'
              : lightingMode === 'sunset'
              ? 'url(#sky-sunset)'
              : 'url(#sky-night)'
          }
          className="transition-all duration-700"
        />

        {/* Stars in Night Mode */}
        {lightingMode === 'night' && (
          <g id="stars" className="opacity-80">
            <circle cx="50" cy="45" r="1" fill="#fff" />
            <circle cx="120" cy="80" r="1.5" fill="#ffd" />
            <circle cx="210" cy="50" r="1" fill="#fff" />
            <circle cx="340" cy="110" r="0.8" fill="#fff" />
            <circle cx="480" cy="35" r="1.2" fill="#fff" />
            <circle cx="650" cy="70" r="1" fill="#fff" />
            <circle cx="780" cy="95" r="1.8" fill="#ffd" />
            <circle cx="890" cy="40" r="1" fill="#fff" />
            <circle cx="940" cy="115" r="1" fill="#fff" />
            <circle cx="280" cy="65" r="1.5" fill="#fff" />
            <circle cx="720" cy="45" r="0.8" fill="#fff" />
          </g>
        )}

        {/* Sunset sun glow */}
        {lightingMode === 'sunset' && (
          <circle cx="850" cy="220" r="140" fill="#F9A03F" opacity="0.3" filter="blur(20px)" />
        )}

        {/* Background Trees / Architectural Volumes in Background */}
        <g id="bg-trees" className="transition-all duration-700">
          {/* Far Left Trees */}
          <polygon
            points="-20,410 -20,250 45,230 45,410"
            fill={
              lightingMode === 'day'
                ? '#E5E9EC'
                : lightingMode === 'sunset'
                ? '#50354E'
                : '#0D1321'
            }
          />
          <polygon
            points="45,410 45,210 120,280 120,410"
            fill={
              lightingMode === 'day'
                ? '#CCD4D9'
                : lightingMode === 'sunset'
                ? '#3D2841'
                : '#090D18'
            }
          />
          {/* Far Right Trees */}
          <polygon
            points="880,410 880,220 1020,240 1020,410"
            fill={
              lightingMode === 'day'
                ? '#E5E9EC'
                : lightingMode === 'sunset'
                ? '#50354E'
                : '#0D1321'
            }
          />
        </g>

        {/* ======================================================== */}
        {/* GROUND LAYER: LAWN AND DRIVEWAY                          */}
        {/* ======================================================== */}
        {/* Green Lawn */}
        <polygon
          points="0,410 600,410 680,600 0,600"
          fill={
            lightingMode === 'day'
              ? '#2F3B1B' // Dark architectural green
              : lightingMode === 'sunset'
              ? '#3D2E16' // Warm brown-green
              : '#131A0B' // Midnight green
          }
          className="transition-all duration-700"
        />

        {/* Driveway - Concrete Entrance (Entrada de Cemento) */}
        <polygon
          points="600,410 1000,410 1000,600 680,600"
          fill={
            lightingMode === 'day'
              ? '#94A3B8' // Slate concrete gray
              : lightingMode === 'sunset'
              ? '#786C65' // Warm sunset cement
              : '#272E3C' // Cool midnight concrete
          }
          className="transition-all duration-700"
        />

        {/* Concrete Expansion Joints (Juntas de dilatación en perspectiva) */}
        <g id="concrete-joints" className="pointer-events-none opacity-40">
          {/* Vertical perspective joints */}
          <line
            x1="700"
            y1="410"
            x2="760"
            y2="600"
            stroke={lightingMode === 'night' ? '#0F172A' : '#475569'}
            strokeWidth="1.2"
            className="transition-all duration-700"
          />
          <line
            x1="800"
            y1="410"
            x2="840"
            y2="600"
            stroke={lightingMode === 'night' ? '#0F172A' : '#475569'}
            strokeWidth="1.2"
            className="transition-all duration-700"
          />
          <line
            x1="900"
            y1="410"
            x2="920"
            y2="600"
            stroke={lightingMode === 'night' ? '#0F172A' : '#475569'}
            strokeWidth="1.2"
            className="transition-all duration-700"
          />

          {/* Horizontal joints dividing into panels */}
          <line
            x1="625"
            y1="470"
            x2="1000"
            y2="470"
            stroke={lightingMode === 'night' ? '#0F172A' : '#475569'}
            strokeWidth="1.2"
            className="transition-all duration-700"
          />
          <line
            x1="650"
            y1="530"
            x2="1000"
            y2="530"
            stroke={lightingMode === 'night' ? '#0F172A' : '#475569'}
            strokeWidth="1.2"
            className="transition-all duration-700"
          />
        </g>

        {/* Concrete Entrance Bridge from Street (Puente de acceso de cemento desde la calle) */}
        <polygon
          points="675,592 1000,592 1000,600 680,600"
          fill={
            lightingMode === 'day'
              ? '#CBD5E1' // Light concrete highlight at street curb
              : lightingMode === 'sunset'
              ? '#9D8D85' // Sunset glow on edge
              : '#3B4452' // Cool night reflection on edge
          }
          className="transition-all duration-700 shadow"
        />

        {/* Dark foundation base (Plinto) */}
        <polygon
          points="69,410 580,410 580,396 69,396"
          fill={
            lightingMode === 'day'
              ? '#424548'
              : lightingMode === 'sunset'
              ? '#393333'
              : '#212325'
          }
          className="transition-all duration-700"
        />

        {/* ======================================================== */}
        {/* HOUSE WALL SURFACES (INTERACTIVE)                        */}
        {/* ======================================================== */}
        {/* 1. Muro Planta Alta Extremo Izq (wall_pa_izq_fondo) */}
        {renderWallPolygon(
          'wall_pa_izq_fondo',
          '146,85 163,85 163,190 146,190',
          'Muro Planta Alta Fondo Izquierdo',
          -0.12 // Slightly shadowed by default
        )}

        {/* 2. Muro Planta Alta Izquierdo (wall_pa_izq) */}
        {renderWallPolygon(
          'wall_pa_izq',
          '163,72 320,72 320,190 163,190',
          'Muro Planta Alta Izquierdo'
        )}

        {/* 3. Muro Planta Alta Centro (wall_pa_centro) */}
        {renderWallPolygon(
          'wall_pa_centro',
          '320,56 435,56 435,225 320,225',
          'Muro Planta Alta Centro'
        )}

        {/* 4. Muro Planta Alta Derecho (wall_pa_der) */}
        {renderWallPolygon(
          'wall_pa_der',
          '578,88 713,88 713,350 578,350',
          'Muro Planta Alta Derecho'
        )}

        {/* 5. Muro Receso de Puerta (wall_receso_puerta) */}
        {renderWallPolygon(
          'wall_receso_puerta',
          '345,225 435,225 435,395 345,395',
          'Muro Receso de Puerta',
          -0.2 // Recessed wall is always in shadow (-20% brightness)
        )}

        {/* 6. Muro Principal Planta Baja (wall_pb_izq) */}
        {renderWallPolygon(
          'wall_pb_izq',
          '108,190 325,190 325,410 108,410',
          'Muro Principal Planta Baja'
        )}

        {/* 7. Columna Central Principal (wall_col_centro) */}
        {renderWallPolygon(
          'wall_col_centro',
          '435,60 578,60 578,395 435,395',
          'Columna Central'
        )}

        {/* 8. Muro Lateral Izquierdo Grosor (wall_lateral_izq_prof) */}
        {/* This represents the side face of the left block going back into the recess */}
        {renderWallPolygon(
          'wall_lateral_izq_prof',
          '325,190 345,225 345,410 325,410',
          'Muro Lateral (Profundidad)',
          -0.3 // Strong shadow because it is facing right (-30%)
        )}

        {/* ======================================================== */}
        {/* NON-WALL INTERACTIVE HOUSE ELEMENTS                      */}
        {/* ======================================================== */}

        {/* A. Front Door Alero/Canopy (Soffit) */}
        <polygon
          points="327,222 435,222 435,232 327,232"
          fill={
            lightingMode === 'day'
              ? '#DCDAD1'
              : lightingMode === 'sunset'
              ? '#B49E93'
              : '#2C2D30'
          }
          stroke="#444"
          strokeWidth="0.5"
        />

        {/* B. Entrance Door (puerta) */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectSurface('puerta')}
          onMouseEnter={() => setHoveredSurfaceId('puerta')}
          onMouseLeave={() => setHoveredSurfaceId(null)}
        >
          {/* Glass panels frame on left of the door */}
          <rect x="350" y="270" width="18" height="125" fill="#3E2723" />
          {/* Glass panels (lit up or dark) */}
          <g>
            <rect
              x="353"
              y="273"
              width="12"
              height="35"
              fill={
                lightingMode === 'night'
                  ? 'url(#glass-night-glow)'
                  : lightingMode === 'sunset'
                  ? 'url(#glass-sunset-grad)'
                  : 'url(#glass-grad)'
              }
              className="transition-all duration-700"
            />
            <rect
              x="353"
              y="313"
              width="12"
              height="35"
              fill={
                lightingMode === 'night'
                  ? 'url(#glass-night-glow)'
                  : lightingMode === 'sunset'
                  ? 'url(#glass-sunset-grad)'
                  : 'url(#glass-grad)'
              }
              className="transition-all duration-700"
            />
            <rect
              x="353"
              y="353"
              width="12"
              height="38"
              fill={
                lightingMode === 'night'
                  ? 'url(#glass-night-glow)'
                  : lightingMode === 'sunset'
                  ? 'url(#glass-sunset-grad)'
                  : 'url(#glass-grad)'
              }
              className="transition-all duration-700"
            />
          </g>

          {/* Wooden Door Panel */}
          <rect
            x="368"
            y="270"
            width="60"
            height="125"
            fill={getSurfaceConfig('puerta').color}
            style={{ transition: 'fill 0.4s ease' }}
          />

          {/* Subtle wood grains or door seams */}
          <line x1="368" y1="270" x2="368" y2="395" stroke="#000" strokeOpacity="0.2" />
          <line x1="428" y1="270" x2="428" y2="395" stroke="#000" strokeOpacity="0.2" />
          <line x1="388" y1="270" x2="388" y2="395" stroke="#000" strokeOpacity="0.08" />

          {/* Door Handle (Metallic silver vertical bar) */}
          <rect x="420" y="315" width="3" height="40" fill="#E2E8F0" rx="1.5" />
          <rect x="420" y="315" width="1" height="40" fill="#94A3B8" />

          {/* Highlights for active selection */}
          {activeSurfaceId === 'puerta' && (
            <rect
              x="350"
              y="270"
              width="78"
              height="125"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.5"
            />
          )}
        </g>

        {/* C. Windows and Frames (marcos) */}
        {/* Left Ground Window */}
        <g>
          {/* Glass panes */}
          <rect
            x="144.5"
            y="242.5"
            width="145"
            height="103"
            fill={
              lightingMode === 'night'
                ? 'url(#glass-night-glow)'
                : lightingMode === 'sunset'
                ? 'url(#glass-sunset-grad)'
                : 'url(#glass-grad)'
            }
            className="transition-all duration-700"
          />
          {/* Glass reflection sash line */}
          {lightingMode !== 'night' && (
            <polygon points="144.5,242.5 217,242.5 144.5,315" fill="#fff" opacity="0.15" />
          )}

          {/* Window Outer Frame (Selectable for frames color) */}
          <rect
            x="142"
            y="240"
            width="150"
            height="108"
            fill="none"
            stroke={getSurfaceConfig('marcos').color}
            strokeWidth="5"
            className="cursor-pointer"
            onClick={() => onSelectSurface('marcos')}
            style={{ transition: 'stroke 0.4s' }}
          />
          {/* Internal Window Divider (Sash) */}
          <line
            x1="217"
            y1="240"
            x2="217"
            y2="348"
            stroke={getSurfaceConfig('marcos').color}
            strokeWidth="3"
            style={{ transition: 'stroke 0.4s' }}
          />
          {/* Highlight when frames are selected */}
          {activeSurfaceId === 'marcos' && (
            <rect x="140" y="238" width="154" height="112" fill="none" stroke="#F59E0B" strokeWidth="2" />
          )}
        </g>

        {/* Left Upper Window */}
        <g>
          {/* Glass */}
          <rect
            x="188.5"
            y="96.5"
            width="106"
            height="69"
            fill={
              lightingMode === 'night'
                ? 'url(#glass-night-glow)'
                : lightingMode === 'sunset'
                ? 'url(#glass-sunset-grad)'
                : 'url(#glass-grad)'
            }
            className="transition-all duration-700"
          />
          {lightingMode !== 'night' && (
            <polygon points="188.5,96.5 241.5,96.5 188.5,149.5" fill="#fff" opacity="0.15" />
          )}

          {/* Frame */}
          <rect
            x="186"
            y="94"
            width="111"
            height="74"
            fill="none"
            stroke={getSurfaceConfig('marcos').color}
            strokeWidth="5"
            className="cursor-pointer"
            onClick={() => onSelectSurface('marcos')}
            style={{ transition: 'stroke 0.4s' }}
          />
          {/* Divider */}
          <line
            x1="241.5"
            y1="94"
            x2="241.5"
            y2="168"
            stroke={getSurfaceConfig('marcos').color}
            strokeWidth="3"
            style={{ transition: 'stroke 0.4s' }}
          />
          {activeSurfaceId === 'marcos' && (
            <rect x="184" y="92" width="115" height="78" fill="none" stroke="#F59E0B" strokeWidth="2" />
          )}
        </g>

        {/* Center Upper Horizontal Window */}
        <g>
          {/* Glass */}
          <rect
            x="335"
            y="100"
            width="84"
            height="32"
            fill={
              lightingMode === 'night'
                ? 'url(#glass-night-glow)'
                : lightingMode === 'sunset'
                ? 'url(#glass-sunset-grad)'
                : 'url(#glass-grad)'
            }
            className="transition-all duration-700"
          />

          {/* Frame */}
          <rect
            x="331"
            y="96"
            width="92"
            height="40"
            fill="none"
            stroke={getSurfaceConfig('marcos').color}
            strokeWidth="5"
            className="cursor-pointer"
            onClick={() => onSelectSurface('marcos')}
            style={{ transition: 'stroke 0.4s' }}
          />
          {activeSurfaceId === 'marcos' && (
            <rect x="329" y="94" width="96" height="44" fill="none" stroke="#F59E0B" strokeWidth="2" />
          )}
        </g>

        {/* Central Tall Vertical Window */}
        <g>
          {/* Glass */}
          <rect
            x="494"
            y="100"
            width="41"
            height="252"
            fill={
              lightingMode === 'night'
                ? 'url(#glass-night-glow)'
                : lightingMode === 'sunset'
                ? 'url(#glass-sunset-grad)'
                : 'url(#glass-grad)'
            }
            className="transition-all duration-700"
          />

          {/* Frame */}
          <rect
            x="490"
            y="96"
            width="49"
            height="260"
            fill="none"
            stroke={getSurfaceConfig('marcos').color}
            strokeWidth="5"
            className="cursor-pointer"
            onClick={() => onSelectSurface('marcos')}
            style={{ transition: 'stroke 0.4s' }}
          />
          {/* Window transom bar (dividing the window into exactly two equal halves at y=226) */}
          <line
            x1="490"
            y1="226"
            x2="539"
            y2="226"
            stroke={getSurfaceConfig('marcos').color}
            strokeWidth="4"
            style={{ transition: 'stroke 0.4s' }}
          />
          {activeSurfaceId === 'marcos' && (
            <rect x="488" y="94" width="53" height="264" fill="none" stroke="#F59E0B" strokeWidth="2" />
          )}
        </g>

        {/* ======================================================== */}
        {/* CARPORT PERGOLA COCHERA (pergola)                        */}
        {/* ======================================================== */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectSurface('pergola')}
          onMouseEnter={() => setHoveredSurfaceId('pergola')}
          onMouseLeave={() => setHoveredSurfaceId(null)}
        >
          {/* Horizontal main beam */}
          <rect
            x="578"
            y="241"
            width="375"
            height="19"
            fill={getSurfaceConfig('pergola').color}
            style={{ transition: 'fill 0.4s' }}
          />
          <rect
            x="578"
            y="260"
            width="375"
            height="4"
            fill={shadeColor(getSurfaceConfig('pergola').color, -0.3)} // Underside shadow
            style={{ transition: 'fill 0.4s' }}
          />

          {/* Vertical Columns */}
          {/* Column 1 (Left front) */}
          <rect
            x="591"
            y="264"
            width="10"
            height="131"
            fill={getSurfaceConfig('pergola').color}
            style={{ transition: 'fill 0.4s' }}
          />
          {/* Column 2 (Center back) */}
          <rect
            x="818"
            y="264"
            width="10"
            height="131"
            fill={shadeColor(getSurfaceConfig('pergola').color, -0.15)} // Shaded back column
            style={{ transition: 'fill 0.4s' }}
          />
          {/* Column 3 (Far Right front) */}
          <rect
            x="935"
            y="264"
            width="12"
            height="156"
            fill={getSurfaceConfig('pergola').color}
            style={{ transition: 'fill 0.4s' }}
          />

          {/* Selection indicator */}
          {activeSurfaceId === 'pergola' && (
            <rect
              x="576"
              y="239"
              width="379"
              height="183"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}
        </g>

        {/* ======================================================== */}
        {/* TWO WHITE CARS PARKED UNDER CARPORT (REAR PROFILE / CULATA) */}
        {/* ======================================================== */}
        <g id="cars" className="opacity-95 transition-all duration-700">
          {/* Shadow beneath cars */}
          <ellipse cx="705" cy="402" rx="48" ry="8" fill="#000" opacity="0.45" />
          <ellipse cx="860" cy="402" rx="48" ry="8" fill="#000" opacity="0.45" />

          {/* Night light glow behind/under cars */}
          {lightingMode === 'night' && (
            <>
              <ellipse cx="705" cy="398" rx="35" ry="8" fill="#EF4444" opacity="0.12" filter="blur(4px)" />
              <ellipse cx="860" cy="398" rx="35" ry="8" fill="#EF4444" opacity="0.12" filter="blur(4px)" />
            </>
          )}

          {/* Car 1 (Left Car) centered at x = 705 */}
          <g>
            {/* Tires */}
            <rect x="677" y="386" width="10" height="12" fill="#1E293B" rx="2" />
            <rect x="723" y="386" width="10" height="12" fill="#1E293B" rx="2" />

            {/* Side Mirrors */}
            <path d="M 667,354 C 662,354 662,358 667,358 Z" fill={lightingMode === 'night' ? '#1E293B' : '#CBD5E1'} stroke="#64748B" strokeWidth="0.5" />
            <path d="M 743,354 C 748,354 748,358 743,358 Z" fill={lightingMode === 'night' ? '#1E293B' : '#CBD5E1'} stroke="#64748B" strokeWidth="0.5" />

            {/* Main Upper Body / Cabin */}
            <path
              d="M 675,358 L 681,332 C 683,328 727,328 729,332 L 735,358 Z"
              fill={lightingMode === 'night' ? '#1E293B' : '#E2E8F0'}
              stroke={lightingMode === 'night' ? '#334155' : '#CBD5E1'}
              strokeWidth="1.2"
              className="transition-all duration-700"
            />

            {/* Rear Windshield Glass */}
            <path
              d="M 678,356 L 683,334 C 685,331 725,331 727,334 L 732,356 Z"
              fill={lightingMode === 'night' ? '#0F172A' : 'url(#glass-grad)'}
              opacity="0.85"
              className="transition-all duration-700"
            />
            {lightingMode !== 'night' && (
              <polygon points="683,334 695,334 687,356 679,356" fill="#fff" opacity="0.15" />
            )}

            {/* Lower Body / Trunk & Bumper */}
            <rect
              x="670"
              y="358"
              width="70"
              height="32"
              fill={lightingMode === 'night' ? '#1E293B' : '#E2E8F0'}
              stroke={lightingMode === 'night' ? '#334155' : '#CBD5E1'}
              strokeWidth="1.2"
              rx="6"
              className="transition-all duration-700"
            />

            {/* Red Taillights (glow at night!) */}
            <rect x="674" y="364" width="12" height="5" fill={lightingMode === 'night' ? '#EF4444' : '#DC2626'} rx="1" className="transition-all duration-700" />
            <rect x="724" y="364" width="12" height="5" fill={lightingMode === 'night' ? '#EF4444' : '#DC2626'} rx="1" className="transition-all duration-700" />
            {/* Taillight LED inner line */}
            <line x1="674" y1="366" x2="686" y2="366" stroke={lightingMode === 'night' ? '#FFF' : '#FCA5A5'} strokeWidth="1" className="transition-all duration-700" />
            <line x1="724" y1="366" x2="736" y2="366" stroke={lightingMode === 'night' ? '#FFF' : '#FCA5A5'} strokeWidth="1" className="transition-all duration-700" />
            {/* Modern light bar strip connecting them */}
            <line x1="686" y1="366" x2="724" y2="366" stroke={lightingMode === 'night' ? '#EF4444' : '#DC2626'} strokeWidth="0.8" opacity="0.7" className="transition-all duration-700" />

            {/* License Plate */}
            <rect x="695" y="376" width="20" height="8" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="0.5" rx="1" />
            <rect x="699" y="379" width="12" height="2" fill="#1E293B" opacity="0.8" />

            {/* Reflectors on bumper */}
            <line x1="676" y1="384" x2="684" y2="384" stroke="#EF4444" strokeWidth="1" opacity="0.8" />
            <line x1="726" y1="384" x2="734" y2="384" stroke="#EF4444" strokeWidth="1" opacity="0.8" />
          </g>

          {/* Car 2 (Right Car) centered at x = 860 */}
          <g>
            {/* Tires */}
            <rect x="832" y="386" width="10" height="12" fill="#1E293B" rx="2" />
            <rect x="878" y="386" width="10" height="12" fill="#1E293B" rx="2" />

            {/* Side Mirrors */}
            <path d="M 822,354 C 817,354 817,358 822,358 Z" fill={lightingMode === 'night' ? '#1E293B' : '#CFD8DC'} stroke="#64748B" strokeWidth="0.5" />
            <path d="M 898,354 C 903,354 903,358 898,358 Z" fill={lightingMode === 'night' ? '#1E293B' : '#CFD8DC'} stroke="#64748B" strokeWidth="0.5" />

            {/* Main Upper Body / Cabin */}
            <path
              d="M 830,358 L 836,332 C 838,328 882,328 884,332 L 890,358 Z"
              fill={lightingMode === 'night' ? '#1E293B' : '#E8EFF5'}
              stroke={lightingMode === 'night' ? '#334155' : '#CFD8DC'}
              strokeWidth="1.2"
              className="transition-all duration-700"
            />

            {/* Rear Windshield Glass */}
            <path
              d="M 833,356 L 838,334 C 840,331 880,331 882,334 L 887,356 Z"
              fill={lightingMode === 'night' ? '#0F172A' : 'url(#glass-grad)'}
              opacity="0.85"
              className="transition-all duration-700"
            />
            {lightingMode !== 'night' && (
              <polygon points="838,334 850,334 842,356 834,356" fill="#fff" opacity="0.15" />
            )}

            {/* Lower Body / Trunk & Bumper */}
            <rect
              x="825"
              y="358"
              width="70"
              height="32"
              fill={lightingMode === 'night' ? '#1E293B' : '#E8EFF5'}
              stroke={lightingMode === 'night' ? '#334155' : '#CFD8DC'}
              strokeWidth="1.2"
              rx="6"
              className="transition-all duration-700"
            />

            {/* Red Taillights (glow at night!) */}
            <rect x="829" y="364" width="12" height="5" fill={lightingMode === 'night' ? '#EF4444' : '#DC2626'} rx="1" className="transition-all duration-700" />
            <rect x="879" y="364" width="12" height="5" fill={lightingMode === 'night' ? '#EF4444' : '#DC2626'} rx="1" className="transition-all duration-700" />
            {/* Taillight LED inner line */}
            <line x1="829" y1="366" x2="841" y2="366" stroke={lightingMode === 'night' ? '#FFF' : '#FCA5A5'} strokeWidth="1" className="transition-all duration-700" />
            <line x1="879" y1="366" x2="891" y2="366" stroke={lightingMode === 'night' ? '#FFF' : '#FCA5A5'} strokeWidth="1" className="transition-all duration-700" />
            {/* Modern light bar strip connecting them */}
            <line x1="841" y1="366" x2="879" y2="366" stroke={lightingMode === 'night' ? '#EF4444' : '#DC2626'} strokeWidth="0.8" opacity="0.7" className="transition-all duration-700" />

            {/* License Plate */}
            <rect x="850" y="376" width="20" height="8" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="0.5" rx="1" />
            <rect x="854" y="379" width="12" height="2" fill="#1E293B" opacity="0.8" />

            {/* Reflectors on bumper */}
            <line x1="831" y1="384" x2="839" y2="384" stroke="#EF4444" strokeWidth="1" opacity="0.8" />
            <line x1="881" y1="384" x2="889" y2="384" stroke="#EF4444" strokeWidth="1" opacity="0.8" />
          </g>
        </g>

        {/* ======================================================== */}
        {/* STAIRS AND WALKING PATHWAY (ENTRANCE STEPS)             */}
        {/* ======================================================== */}
        <g
          id="stairs"
          className="cursor-pointer"
          onMouseEnter={() => setHoveredSurfaceId('escalera')}
          onMouseLeave={() => setHoveredSurfaceId(null)}
          onClick={() => onSelectSurface('escalera')}
        >
          {/* Step 1 (Top) */}
          <polygon
            points="355,395 435,395 435,399 355,399"
            fill={getSurfaceConfig('escalera').color}
            filter={getSurfaceConfig('escalera').texture === 'stucco' ? 'url(#stucco-filter)' : undefined}
            style={{ transition: 'fill 0.4s' }}
          />
          {getSurfaceConfig('escalera').texture !== 'none' && getSurfaceConfig('escalera').texture !== 'stucco' && (
            <polygon
              points="355,395 435,395 435,399 355,399"
              fill={`url(#pattern-${getSurfaceConfig('escalera').texture})`}
              style={{ mixBlendMode: 'multiply', opacity: getSurfaceConfig('escalera').textureOpacity, transition: 'opacity 0.4s' }}
            />
          )}

          {/* Step 2 top */}
          <polygon
            points="347,399 435,399 435,407 347,407"
            fill={getSurfaceConfig('escalera').color}
            filter={getSurfaceConfig('escalera').texture === 'stucco' ? 'url(#stucco-filter)' : undefined}
            style={{ transition: 'fill 0.4s' }}
          />
          {getSurfaceConfig('escalera').texture !== 'none' && getSurfaceConfig('escalera').texture !== 'stucco' && (
            <polygon
              points="347,399 435,399 435,407 347,407"
              fill={`url(#pattern-${getSurfaceConfig('escalera').texture})`}
              style={{ mixBlendMode: 'multiply', opacity: getSurfaceConfig('escalera').textureOpacity, transition: 'opacity 0.4s' }}
            />
          )}
          {/* Step 2 side (riser, darker) */}
          <polygon
            points="347,407 435,407 435,413 347,413"
            fill={shadeColor(getSurfaceConfig('escalera').color, -0.2)}
            style={{ transition: 'fill 0.4s' }}
          />

          {/* Step 3 top */}
          <polygon
            points="338,413 435,413 435,423 338,423"
            fill={getSurfaceConfig('escalera').color}
            filter={getSurfaceConfig('escalera').texture === 'stucco' ? 'url(#stucco-filter)' : undefined}
            style={{ transition: 'fill 0.4s' }}
          />
          {getSurfaceConfig('escalera').texture !== 'none' && getSurfaceConfig('escalera').texture !== 'stucco' && (
            <polygon
              points="338,413 435,413 435,423 338,423"
              fill={`url(#pattern-${getSurfaceConfig('escalera').texture})`}
              style={{ mixBlendMode: 'multiply', opacity: getSurfaceConfig('escalera').textureOpacity, transition: 'opacity 0.4s' }}
            />
          )}
          {/* Step 3 side */}
          <polygon
            points="338,423 435,423 435,429 338,429"
            fill={shadeColor(getSurfaceConfig('escalera').color, -0.25)}
            style={{ transition: 'fill 0.4s' }}
          />

          {/* Step 4 top */}
          <polygon
            points="328,429 432,429 432,443 328,443"
            fill={getSurfaceConfig('escalera').color}
            filter={getSurfaceConfig('escalera').texture === 'stucco' ? 'url(#stucco-filter)' : undefined}
            style={{ transition: 'fill 0.4s' }}
          />
          {getSurfaceConfig('escalera').texture !== 'none' && getSurfaceConfig('escalera').texture !== 'stucco' && (
            <polygon
              points="328,429 432,429 432,443 328,443"
              fill={`url(#pattern-${getSurfaceConfig('escalera').texture})`}
              style={{ mixBlendMode: 'multiply', opacity: getSurfaceConfig('escalera').textureOpacity, transition: 'opacity 0.4s' }}
            />
          )}
          {/* Step 4 side */}
          <polygon
            points="328,443 432,443 432,451 328,451"
            fill={shadeColor(getSurfaceConfig('escalera').color, -0.28)}
            style={{ transition: 'fill 0.4s' }}
          />

          {/* Step 5 top */}
          <polygon
            points="315,451 428,451 428,469 315,469"
            fill={getSurfaceConfig('escalera').color}
            filter={getSurfaceConfig('escalera').texture === 'stucco' ? 'url(#stucco-filter)' : undefined}
            style={{ transition: 'fill 0.4s' }}
          />
          {getSurfaceConfig('escalera').texture !== 'none' && getSurfaceConfig('escalera').texture !== 'stucco' && (
            <polygon
              points="315,451 428,451 428,469 315,469"
              fill={`url(#pattern-${getSurfaceConfig('escalera').texture})`}
              style={{ mixBlendMode: 'multiply', opacity: getSurfaceConfig('escalera').textureOpacity, transition: 'opacity 0.4s' }}
            />
          )}
          {/* Step 5 side */}
          <polygon
            points="315,469 428,469 428,479 315,479"
            fill={shadeColor(getSurfaceConfig('escalera').color, -0.32)}
            style={{ transition: 'fill 0.4s' }}
          />

          {/* Step 6 top */}
          <polygon
            points="298,479 422,479 422,501 298,501"
            fill={getSurfaceConfig('escalera').color}
            filter={getSurfaceConfig('escalera').texture === 'stucco' ? 'url(#stucco-filter)' : undefined}
            style={{ transition: 'fill 0.4s' }}
          />
          {getSurfaceConfig('escalera').texture !== 'none' && getSurfaceConfig('escalera').texture !== 'stucco' && (
            <polygon
              points="298,479 422,479 422,501 298,501"
              fill={`url(#pattern-${getSurfaceConfig('escalera').texture})`}
              style={{ mixBlendMode: 'multiply', opacity: getSurfaceConfig('escalera').textureOpacity, transition: 'opacity 0.4s' }}
            />
          )}
          {/* Step 6 side */}
          <polygon
            points="298,501 422,501 422,513 298,513"
            fill={shadeColor(getSurfaceConfig('escalera').color, -0.35)}
            style={{ transition: 'fill 0.4s' }}
          />

          {/* Highlight Outline around stairs when active/hovered */}
          {(activeSurfaceId === 'escalera' || hoveredSurfaceId === 'escalera') && (
            <polygon
              points="355,395 435,395 422,513 298,513"
              fill="none"
              stroke={activeSurfaceId === 'escalera' ? '#F59E0B' : '#FBBF24'}
              strokeWidth={activeSurfaceId === 'escalera' ? '3' : '2'}
              strokeDasharray={activeSurfaceId === 'escalera' ? 'none' : '4 4'}
              className="transition-all duration-200"
              style={{ pointerEvents: 'none' }}
            />
          )}
        </g>

        {/* ======================================================== */}
        {/* WHITE BOULDERS (DECORATIVE STONES)                       */}
        {/* ======================================================== */}
        <g id="boulders" className="transition-all duration-700">
          {/* Left Stone Row */}
          {/* Stone L1 (Top) */}
          <polygon
            points="272,410 322,402 312,419 285,425"
            fill={lightingMode === 'night' ? '#334155' : '#F1F5F9'}
            stroke="#94A3B8"
            strokeWidth="0.5"
          />
          {/* Stone L2 (Mid) */}
          <polygon
            points="250,432 305,424 295,446 262,453"
            fill={lightingMode === 'night' ? '#334155' : '#F8FAFC'}
            stroke="#94A3B8"
            strokeWidth="0.5"
          />
          {/* Stone L3 (Bottom) */}
          <polygon
            points="225,475 298,460 285,498 240,505"
            fill={lightingMode === 'night' ? '#334155' : '#FFFFFF'}
            stroke="#94A3B8"
            strokeWidth="0.5"
          />

          {/* Right Stone Row */}
          {/* Stone R1 (Top) */}
          <polygon
            points="450,402 495,404 485,417 458,414"
            fill={lightingMode === 'night' ? '#334155' : '#F1F5F9'}
            stroke="#94A3B8"
            strokeWidth="0.5"
          />
          {/* Stone R2 (Mid-Top) */}
          <polygon
            points="435,423 488,419 475,438 442,434"
            fill={lightingMode === 'night' ? '#334155' : '#F8FAFC'}
            stroke="#94A3B8"
            strokeWidth="0.5"
          />
          {/* Stone R3 (Mid-Bottom) */}
          <polygon
            points="440,448 495,443 480,466 445,463"
            fill={lightingMode === 'night' ? '#334155' : '#FFFFFF'}
            stroke="#94A3B8"
            strokeWidth="0.5"
          />
          {/* Stone R4 (Bottom) */}
          <polygon
            points="425,488 488,480 472,510 432,508"
            fill={lightingMode === 'night' ? '#334155' : '#FFFFFF'}
            stroke="#94A3B8"
            strokeWidth="0.5"
          />
        </g>

        {/* ======================================================== */}
        {/* LIGHTS & SCONCE FIXTURES LAYER (WALL LAMPS)             */}
        {/* ======================================================== */}
        {/* Night-Mode Light cones projection */}
        {lightingMode === 'night' && (
          <g id="light-beams" className="pointer-events-none" style={{ opacity: intensityOfLights }}>
            {lamps.map((lamp) => (
              <g key={`beams-${lamp.id}`}>
                {/* UPWARD light cone */}
                <polygon
                  points={`${lamp.cx - 2},${lamp.cy - 6} ${lamp.cx - 50},${lamp.cy - 140} ${
                    lamp.cx + 50
                  },${lamp.cy - 140} ${lamp.cx + 2},${lamp.cy - 6}`}
                  fill="url(#light-cone-up)"
                  style={{ mixBlendMode: 'screen' }}
                />
                {/* DOWNWARD light cone */}
                <polygon
                  points={`${lamp.cx - 2},${lamp.cy + 6} ${lamp.cx - 50},${lamp.cy + 140} ${
                    lamp.cx + 50
                  },${lamp.cy + 140} ${lamp.cx + 2},${lamp.cy + 6}`}
                  fill="url(#light-cone-down)"
                  style={{ mixBlendMode: 'screen' }}
                />
                {/* Bulb glowing radial burst */}
                <circle cx={lamp.cx} cy={lamp.cy} r="25" fill="url(#bulb-glow)" />
              </g>
            ))}
          </g>
        )}

        {/* Physical Wall Sconces (Sólidos) */}
        <g id="sconces" className="transition-all duration-700">
          {lamps.map((lamp) => (
            <g key={lamp.id}>
              {/* Fixture outer casing (small vertical rectangle) */}
              <rect
                x={lamp.cx - 4}
                y={lamp.cy - 7}
                width="8"
                height="14"
                fill={lightingMode === 'night' ? '#1E293B' : '#FFFFFF'}
                stroke="#475569"
                strokeWidth="0.8"
                rx="1"
              />
              {/* Bulb core inside */}
              <rect
                x={lamp.cx - 2}
                y={lamp.cy - 4}
                width="4"
                height="8"
                fill={lightingMode === 'night' ? '#FEE2E2' : '#CBD5E1'}
                rx="0.5"
              />
            </g>
          ))}
        </g>

        {/* ======================================================== */}
        {/* NIGHT MODE DARK TRANSPARENT OVERLAY                      */}
        {/* ======================================================== */}
        {/* To make the building and environment blend perfectly at night */}
        {lightingMode === 'night' && (
          <rect
            width="1000"
            height="600"
            fill="#090D1A"
            opacity="0.35"
            className="pointer-events-none transition-all duration-700"
          />
        )}
        {lightingMode === 'sunset' && (
          <rect
            width="1000"
            height="600"
            fill="#EA580C"
            opacity="0.12"
            className="pointer-events-none transition-all duration-700"
            style={{ mixBlendMode: 'color-burn' }}
          />
        )}

        {/* ======================================================== */}
        {/* ALIGNMENT GRID FOR ARCHITECTURAL PLAN (OPTIONAL)        */}
        {/* ======================================================== */}
        {showGrid && (
          <g id="grid" className="opacity-85 pointer-events-none transition-all duration-300">
            {/* Outer border coordinate rulers */}
            <rect x="0" y="0" width="1000" height="600" fill="none" stroke="#06B6D4" strokeWidth="1.5" />
            
            {/* Horizontal lines */}
            {Array.from({ length: 12 }).map((_, i) => {
              const yVal = i * 50;
              if (yVal === 0 || yVal === 600) return null;
              return (
                <g key={`h-grid-${i}`}>
                  <line
                    x1="0"
                    y1={yVal}
                    x2="1000"
                    y2={yVal}
                    stroke="#06B6D4"
                    strokeWidth="0.8"
                    strokeDasharray="3 4"
                    opacity="0.6"
                  />
                  {/* Ruler ticks on both sides */}
                  <line x1="0" y1={yVal} x2="10" y2={yVal} stroke="#06B6D4" strokeWidth="1.5" />
                  <line x1="990" y1={yVal} x2="1000" y2={yVal} stroke="#06B6D4" strokeWidth="1.5" />
                </g>
              );
            })}
            
            {/* Vertical lines */}
            {Array.from({ length: 20 }).map((_, i) => {
              const xVal = i * 50;
              if (xVal === 0 || xVal === 1000) return null;
              return (
                <g key={`v-grid-${i}`}>
                  <line
                    x1={xVal}
                    y1="0"
                    x2={xVal}
                    y2="600"
                    stroke="#06B6D4"
                    strokeWidth="0.8"
                    strokeDasharray="3 4"
                    opacity="0.6"
                  />
                  {/* Ruler ticks on top and bottom */}
                  <line x1={xVal} y1="0" x2={xVal} y2="10" stroke="#06B6D4" strokeWidth="1.5" />
                  <line x1={xVal} y1="590" x2={xVal} y2="600" stroke="#06B6D4" strokeWidth="1.5" />
                </g>
              );
            })}

            {/* Coordinate Label Overlays (A-S on top/bottom, 1-11 on sides) */}
            <g id="grid-coordinates" className="font-mono text-[9px] font-bold fill-cyan-400">
              {/* Vertical column markers */}
              {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S'].map((letter, i) => {
                const xVal = (i + 1) * 50;
                return (
                  <g key={`col-marker-${i}`}>
                    {/* Top label with dark backing circle for high legibility */}
                    <rect x={xVal - 8} y="4" width="16" height="12" rx="2" fill="#090D1A" opacity="0.85" />
                    <text x={xVal} y="13" textAnchor="middle" className="fill-cyan-400 font-bold font-mono">
                      {letter}
                    </text>
                    {/* Bottom label */}
                    <rect x={xVal - 8} y="584" width="16" height="12" rx="2" fill="#090D1A" opacity="0.85" />
                    <text x={xVal} y="593" textAnchor="middle" className="fill-cyan-400 font-bold font-mono">
                      {letter}
                    </text>
                  </g>
                );
              })}

              {/* Horizontal row markers */}
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'].map((num, i) => {
                const yVal = (i + 1) * 50;
                return (
                  <g key={`row-marker-${i}`}>
                    {/* Left label */}
                    <rect x="4" y={yVal - 8} width="16" height="12" rx="2" fill="#090D1A" opacity="0.85" />
                    <text x="12" y={yVal + 1} textAnchor="middle" className="fill-cyan-400 font-bold font-mono">
                      {num}
                    </text>
                    {/* Right label */}
                    <rect x="980" y={yVal - 8} width="16" height="12" rx="2" fill="#090D1A" opacity="0.85" />
                    <text x="988" y={yVal + 1} textAnchor="middle" className="fill-cyan-400 font-bold font-mono">
                      {num}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Technical HUD Details */}
            <g id="grid-hud" className="font-mono text-[9px] fill-cyan-400/90 select-none">
              <rect x="25" y="25" width="140" height="36" rx="2" fill="#090D1A" stroke="#06B6D4" strokeWidth="0.8" opacity="0.9" />
              <text x="35" y="38" className="font-bold">MODULACIÓN DE FACHADA</text>
              <text x="35" y="49" className="text-[8px] fill-cyan-500/80">REJILLA: 50x50 cm | ESCALA 1:50</text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
