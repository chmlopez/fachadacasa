import React, { useState } from 'react';
import {
  Paintbrush,
  Layers,
  Sparkles,
  FileText,
  Check,
  Sliders,
  Sun,
  Moon,
  Compass,
  Grid,
  RotateCcw,
  VolumeX,
  Hammer,
  Save,
  Trash2,
  Edit2,
  X,
  RefreshCw
} from 'lucide-react';
import { AppState, TextureId, ColorItem, SavedDesign, SurfaceConfig } from '../types';
import { generateAndDownloadFicha } from '../utils/exportUtils';
import {
  COLOR_CATEGORIES,
  ELEMENT_COLORS,
  TEXTURES,
  SURFACES,
  PRESETS
} from '../data/architecturalData';

interface SidebarProps {
  state: AppState;
  isDarkMode: boolean;
  onChangeSurface: (id: string, config: { color?: string; texture?: TextureId; textureOpacity?: number; textureScale?: number }) => void;
  onSelectSurface: (id: string) => void;
  onChangeLightingMode: (mode: 'day' | 'sunset' | 'night') => void;
  onToggleGrid: () => void;
  onChangeLightIntensity: (val: number) => void;
  onResetToDefaults: () => void;
  onOpenExportModal: () => void;
  onUpdateAllWalls: (config: { color?: string; texture?: TextureId; textureOpacity?: number; textureScale?: number }) => void;
  savedDesigns: SavedDesign[];
  onSaveDesign: (name: string) => void;
  onLoadDesign: (id: string) => void;
  onDeleteDesign: (id: string) => void;
  onUpdateDesign: (id: string, name?: string, surfaces?: Record<string, any>) => void;
}

type TabId = 'paint' | 'elements' | 'presets' | 'budget';

export const Sidebar: React.FC<SidebarProps> = ({
  state,
  isDarkMode,
  onChangeSurface,
  onSelectSurface,
  onChangeLightingMode,
  onToggleGrid,
  onChangeLightIntensity,
  onResetToDefaults,
  onOpenExportModal,
  onUpdateAllWalls,
  savedDesigns,
  onSaveDesign,
  onLoadDesign,
  onDeleteDesign,
  onUpdateDesign,
}) => {
  const { surfaces, activeSurfaceId, lightingMode, showGrid, intensityOfLights } = state;
  const [activeTab, setActiveTab] = useState<TabId>('paint');
  const [colorSearch, setColorSearch] = useState('');
  const [paintAllWallsTogether, setPaintAllWallsTogether] = useState(false);
  const [newDesignName, setNewDesignName] = useState('');
  const [editingDesignId, setEditingDesignId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>('');
  const [deletingDesignId, setDeletingDesignId] = useState<string | null>(null);
  const [overwritingDesignId, setOverwritingDesignId] = useState<string | null>(null);

  const activeSurface = SURFACES.find((s) => s.id === activeSurfaceId) || SURFACES[0];
  const activeConfig = surfaces[activeSurface.id] || {
    color: '#F1ECE1',
    texture: 'none',
    textureOpacity: 0.4,
    textureScale: 1,
  };

  const applyChange = (config: { color?: string; texture?: TextureId; textureOpacity?: number; textureScale?: number }) => {
    if (paintAllWallsTogether && activeSurface.category === 'walls') {
      onUpdateAllWalls(config);
    } else {
      onChangeSurface(activeSurface.id, config);
    }
  };

  // Filter colors based on search query
  const getFilteredCategories = () => {
    if (!colorSearch) return COLOR_CATEGORIES;
    return COLOR_CATEGORIES.map((cat) => ({
      ...cat,
      colors: cat.colors.filter(
        (c) =>
          c.name.toLowerCase().includes(colorSearch.toLowerCase()) ||
          c.code.toLowerCase().includes(colorSearch.toLowerCase()) ||
          c.hex.toLowerCase().includes(colorSearch.toLowerCase())
      ),
    })).filter((cat) => cat.colors.length > 0);
  };

  // Helper to calculate estimated paint consumption
  const calculatePaintBudget = () => {
    let totalWallArea = 0;
    const items: { name: string; area: number; colorName: string; hex: string; textureName: string; litersNeeded: number }[] = [];

    SURFACES.forEach((s) => {
      if (s.category === 'walls') {
        const config = surfaces[s.id] || { color: '#F1ECE1', texture: 'none' };
        const area = s.areaM2;
        totalWallArea += area;

        // Find color name
        let colorName = 'Personalizado';
        COLOR_CATEGORIES.forEach((cat) => {
          const match = cat.colors.find((c) => c.hex.toLowerCase() === config.color.toLowerCase());
          if (match) colorName = match.name;
        });

        // Find texture name
        const textureName = TEXTURES.find((t) => t.id === config.texture)?.name || 'Liso';

        // Est. paint consumption (2 coats: 1 Liter covers approx 6 m2)
        const liters = Math.round((area / 6) * 10) / 10;

        items.push({
          name: s.name,
          area,
          colorName,
          hex: config.color,
          textureName,
          litersNeeded: liters,
        });
      }
    });

    const totalLiters = Math.round((totalWallArea / 6) * 10) / 10;
    // 1 big bucket is 20 Liters, 1 small can is 4 Liters
    const bigBuckets = Math.floor(totalLiters / 20);
    const smallCans = Math.ceil((totalLiters % 20) / 4);

    return { totalWallArea, totalLiters, bigBuckets, smallCans, items };
  };

  const budget = calculatePaintBudget();

  return (
    <div className={`flex flex-col h-full rounded-none overflow-hidden border transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-zinc-900 border-zinc-800 text-zinc-100' 
        : 'bg-white border-zinc-200 text-zinc-900'
    }`} id="designer-sidebar">
      {/* 1. SURFACE CONTEXT HEADER */}
      <div className={`p-4 border-b transition-colors duration-300 ${
        isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
      }`}>
        <span className="text-[9px] uppercase tracking-wider font-mono text-zinc-500 block mb-0.5">
          SUPERFICIE ACTIVA
        </span>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`w-8 h-8 rounded-none shadow-inner border relative overflow-hidden transition-colors ${
                isDarkMode ? 'border-zinc-850' : 'border-zinc-200'
              }`}
              style={{ backgroundColor: activeConfig.color }}
            >
              {activeConfig.texture !== 'none' && (
                <div
                  className="absolute inset-0 opacity-40 mix-blend-multiply"
                  style={{
                    backgroundImage: `url(#pattern-${activeConfig.texture})`,
                    backgroundSize: 'cover',
                  }}
                />
              )}
            </div>
            <div>
              <h3 className={`text-sm font-semibold tracking-tight leading-tight transition-colors ${
                isDarkMode ? 'text-white' : 'text-zinc-950'
              }`}>
                {activeSurface.name}
              </h3>
              <p className={`text-[11px] font-mono leading-none mt-1 transition-colors ${
                isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
              }`}>
                Color: {activeConfig.color.toUpperCase()} • {activeSurface.category === 'walls' ? 'Muro' : 'Elemento'}
              </p>
            </div>
          </div>
          <span className={`text-[9px] font-mono px-2 py-0.5 rounded-none border transition-colors ${
            isDarkMode 
              ? 'bg-zinc-800 text-zinc-300 border-zinc-700' 
              : 'bg-zinc-100 text-zinc-700 border-zinc-200'
          }`}>
            {activeSurface.category === 'walls' ? 'MURO DE FACHADA' : 'ACCESORIO'}
          </span>
        </div>
        <p className={`text-xs mt-2.5 leading-relaxed p-2.5 rounded-none border transition-colors ${
          isDarkMode 
            ? 'text-zinc-400 bg-zinc-900/40 border-zinc-800/30' 
            : 'text-zinc-600 bg-zinc-100/40 border-zinc-200/50'
        }`}>
          {activeSurface.description}
        </p>
      </div>

      {/* 2. TAB NAVIGATION */}
      <div className={`flex border-b transition-colors duration-300 ${
        isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
      }`}>
        <button
          onClick={() => {
            setActiveTab('paint');
            // If currently selected elements, switch to a wall
            if (activeSurface.category !== 'walls') {
              onSelectSurface('wall_pb_izq');
            }
          }}
          className={`flex-1 py-3 px-1 text-xs font-bold uppercase tracking-wider flex flex-col items-center justify-center border-b-2 transition-all rounded-none ${
            activeTab === 'paint'
              ? isDarkMode 
                ? 'text-white border-white bg-zinc-900/40' 
                : 'text-zinc-950 border-zinc-950 bg-white/60'
              : 'text-zinc-500 border-transparent hover:text-zinc-300'
          }`}
          title="Pinturas y texturas de muros"
        >
          <Paintbrush className="w-4 h-4 mb-1" />
          Muros
        </button>
        <button
          onClick={() => {
            setActiveTab('elements');
            // Switch to elements if active was wall
            if (activeSurface.category !== 'elements') {
              onSelectSurface('puerta');
            }
          }}
          className={`flex-1 py-3 px-1 text-xs font-bold uppercase tracking-wider flex flex-col items-center justify-center border-b-2 transition-all rounded-none ${
            activeTab === 'elements'
              ? isDarkMode 
                ? 'text-white border-white bg-zinc-900/40' 
                : 'text-zinc-950 border-zinc-950 bg-white/60'
              : 'text-zinc-500 border-transparent hover:text-zinc-300'
          }`}
          title="Puerta, aberturas y pérgola"
        >
          <Layers className="w-4 h-4 mb-1" />
          Accesorios
        </button>
        <button
          onClick={() => setActiveTab('presets')}
          className={`flex-1 py-3 px-1 text-xs font-bold uppercase tracking-wider flex flex-col items-center justify-center border-b-2 transition-all rounded-none ${
            activeTab === 'presets'
              ? isDarkMode 
                ? 'text-white border-white bg-zinc-900/40' 
                : 'text-zinc-950 border-zinc-950 bg-white/60'
              : 'text-zinc-500 border-transparent hover:text-zinc-300'
          }`}
          title="Estilos predefinidos"
        >
          <Sparkles className="w-4 h-4 mb-1" />
          Estilos
        </button>
        <button
          onClick={() => setActiveTab('budget')}
          className={`flex-1 py-3 px-1 text-xs font-bold uppercase tracking-wider flex flex-col items-center justify-center border-b-2 transition-all rounded-none ${
            activeTab === 'budget'
              ? isDarkMode 
                ? 'text-white border-white bg-zinc-900/40' 
                : 'text-zinc-950 border-zinc-950 bg-white/60'
              : 'text-zinc-500 border-transparent hover:text-zinc-300'
          }`}
          title="Ficha de diseño"
        >
          <FileText className="w-4 h-4 mb-1" />
          Ficha
        </button>
      </div>

      {/* 3. SCROLLABLE TAB PANEL CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar min-h-0">
        {/* ==================== TAB 1: WALLS PAINT & TEXTURES ==================== */}
        {activeTab === 'paint' && (
          <div className="space-y-5">
            {/* Unified paint all walls toggle */}
            <div className={`p-3 border flex items-center justify-between transition-colors ${
              isDarkMode ? 'bg-zinc-950/60 border-zinc-850' : 'bg-zinc-50 border-zinc-200'
            }`}>
              <div className="flex flex-col pr-2">
                <span className={`text-[10px] font-bold uppercase font-mono tracking-wider flex items-center gap-1.5 ${
                  isDarkMode ? 'text-white' : 'text-zinc-900'
                }`}>
                  <span className="w-1.5 h-1.5 bg-amber-500"></span>
                  Pintar toda la casa en conjunto
                </span>
                <p className="text-[9px] text-zinc-500 font-mono mt-0.5 leading-normal">
                  Aplica color y textura a todos los muros simultáneamente.
                </p>
              </div>
              <button
                onClick={() => setPaintAllWallsTogether(!paintAllWallsTogether)}
                className={`w-9 h-5 flex items-center p-0.5 border cursor-pointer shrink-0 transition-all ${
                  paintAllWallsTogether 
                    ? isDarkMode ? 'bg-white border-white justify-end' : 'bg-zinc-950 border-zinc-950 justify-end' 
                    : isDarkMode ? 'bg-zinc-900 border-zinc-700 justify-start' : 'bg-zinc-100 border-zinc-300 justify-start'
                }`}
              >
                <div className={`w-3.5 h-3.5 ${paintAllWallsTogether ? (isDarkMode ? 'bg-zinc-950' : 'bg-white') : (isDarkMode ? 'bg-zinc-950' : 'bg-zinc-400')}`} />
              </button>
            </div>

            {/* Quick selector of other walls */}
            <div>
              <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block mb-2 font-mono">
                SELECCIONAR OTRO MURO
              </label>
              <div className="grid grid-cols-2 gap-1">
                {SURFACES.filter((s) => s.category === 'walls').map((s) => {
                  const sConf = surfaces[s.id] || { color: '#F1ECE1' };
                  return (
                    <button
                      key={s.id}
                      onClick={() => onSelectSurface(s.id)}
                      className={`flex items-center space-x-2 p-1.5 rounded-none text-left text-xs transition border cursor-pointer ${
                        activeSurfaceId === s.id
                          ? isDarkMode 
                            ? 'bg-zinc-850 border-zinc-400 text-white' 
                            : 'bg-zinc-200 border-zinc-500 text-zinc-950'
                          : isDarkMode 
                            ? 'bg-zinc-950/30 border-zinc-800/80 text-zinc-400 hover:bg-zinc-805 hover:text-zinc-200' 
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      }`}
                    >
                      <div
                        className="w-3.5 h-3.5 rounded-none border border-white/10"
                        style={{ backgroundColor: sConf.color }}
                      />
                      <span className="truncate w-full block text-[11px] font-medium">{s.name.replace('Muro ', '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Realistic Textures Selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider flex items-center font-mono">
                  <Sliders className="w-3 h-3 mr-1" /> REVESTIMIENTO / TEXTURA
                </label>
                {activeConfig.texture !== 'none' && (
                  <span className={`text-[10px] font-mono ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    {TEXTURES.find((t) => t.id === activeConfig.texture)?.name}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {TEXTURES.map((tex) => (
                  <button
                    key={tex.id}
                    onClick={() => applyChange({ texture: tex.id })}
                    className={`flex flex-col items-center justify-center p-2 rounded-none text-center transition border cursor-pointer ${
                      activeConfig.texture === tex.id
                        ? isDarkMode 
                          ? 'bg-zinc-800 border-zinc-400 text-zinc-100 shadow-lg' 
                          : 'bg-zinc-100 border-zinc-500 text-zinc-950 shadow-sm'
                        : isDarkMode 
                          ? 'bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200' 
                          : 'bg-zinc-50 border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-800'
                    }`}
                    title={tex.description}
                  >
                    {/* Visual texture swatch thumbnail */}
                    <div className={`w-8 h-8 rounded-none mb-1 relative overflow-hidden ${tex.thumbnail}`}>
                      {/* For patterned textures */}
                      {tex.id !== 'none' && tex.id !== 'stucco' && (
                        <div
                          className="absolute inset-0 opacity-80 mix-blend-multiply"
                          style={{
                            backgroundImage: `url(#pattern-${tex.id})`,
                            backgroundSize: '24px',
                          }}
                        />
                      )}
                      {/* Stucco simulation swatch */}
                      {tex.id === 'stucco' && (
                        <div className="absolute inset-0 bg-yellow-50/15 filter saturate-0 opacity-70" style={{ backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1.5px)', backgroundSize: '3px 3px' }} />
                      )}
                    </div>
                    <span className="text-[9px] font-medium leading-none truncate w-full block">{tex.name}</span>
                  </button>
                ))}
              </div>

              {/* Texture scale and opacity sliders (if texture isn't 'none') */}
              {activeConfig.texture !== 'none' && (
                <div className={`mt-3.5 p-3 rounded-none border space-y-3 transition-colors ${
                  isDarkMode ? 'bg-zinc-950/40 border-zinc-800/80' : 'bg-zinc-50 border-zinc-200'
                }`}>
                  {/* Opacity Slider */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                      <span className="text-zinc-500">Opacidad / Relieve</span>
                      <span className={`font-mono ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                        {Math.round(activeConfig.textureOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={activeConfig.textureOpacity}
                      onChange={(e) =>
                        applyChange({ textureOpacity: parseFloat(e.target.value) })
                      }
                      className={`w-full h-1 rounded-none appearance-none cursor-pointer ${
                        isDarkMode ? 'accent-white bg-zinc-800' : 'accent-zinc-950 bg-zinc-300'
                      }`}
                    />
                  </div>

                  {/* Scale Slider (disable for Stucco as it uses filter) */}
                  {activeConfig.texture !== 'stucco' && (
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                        <span className="text-zinc-500">Escala / Tamaño</span>
                        <span className={`font-mono ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                          {Math.round(activeConfig.textureScale * 10) / 10}x
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="2.5"
                        step="0.1"
                        value={activeConfig.textureScale}
                        onChange={(e) =>
                          applyChange({ textureScale: parseFloat(e.target.value) })
                        }
                        className={`w-full h-1 rounded-none appearance-none cursor-pointer ${
                          isDarkMode ? 'accent-white bg-zinc-800' : 'accent-zinc-950 bg-zinc-300'
                        }`}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Curator Architectural Paint Palettes */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider font-mono">
                  PALETA DE PINTURAS DE DISEÑO
                </label>
                <input
                  type="text"
                  placeholder="Buscar tono..."
                  value={colorSearch}
                  onChange={(e) => setColorSearch(e.target.value)}
                  className={`border text-[10px] px-2 py-1 rounded-none w-28 font-mono focus:outline-none transition-colors ${
                    isDarkMode 
                      ? 'bg-zinc-950 border-zinc-800 text-zinc-300 placeholder-zinc-500 focus:border-zinc-600' 
                      : 'bg-white border-zinc-300 text-zinc-800 placeholder-zinc-400 focus:border-zinc-400'
                  }`}
                />
              </div>

              {getFilteredCategories().map((cat) => (
                <div key={cat.id} className="space-y-1.5">
                  <span className={`text-[10px] font-semibold block px-1 font-mono ${
                    isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
                  }`}>
                    {cat.name.toUpperCase()}
                  </span>
                  <div className="grid grid-cols-5 gap-1.5">
                    {cat.colors.map((color) => {
                      const isActive = activeConfig.color.toLowerCase() === color.hex.toLowerCase();
                      return (
                        <button
                          key={color.hex}
                          onClick={() => applyChange({ color: color.hex })}
                          className={`flex flex-col items-center p-1.5 rounded-none transition cursor-pointer ${
                            isActive
                              ? isDarkMode 
                                ? 'bg-zinc-800 text-white border border-zinc-400 shadow-md' 
                                : 'bg-zinc-100 text-zinc-955 border border-zinc-500 shadow-sm'
                              : isDarkMode 
                                ? 'bg-zinc-950/20 text-zinc-400 hover:bg-zinc-800/45 border border-transparent' 
                                : 'bg-zinc-50 text-zinc-500 hover:bg-zinc-100 border border-transparent'
                          }`}
                          title={`${color.name} (${color.code})`}
                        >
                          <div
                            className="w-full aspect-square rounded-none shadow-inner border border-white/10 flex items-center justify-center"
                            style={{ backgroundColor: color.hex }}
                          >
                            {isActive && <Check className="w-3.5 h-3.5 text-zinc-900 filter drop-shadow" />}
                          </div>
                          <span className="text-[9px] truncate w-full block text-center font-medium mt-1 leading-none">
                            {color.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {getFilteredCategories().length === 0 && (
                <p className="text-center text-xs text-zinc-500 py-4 font-mono">No se encontraron tonos de pintura.</p>
              )}
            </div>

            {/* Custom HEX Color Picker */}
            <div className={`border p-3.5 rounded-none space-y-2 transition-colors ${
              isDarkMode ? 'bg-zinc-950/40 border-zinc-800/80' : 'bg-zinc-50 border-zinc-200'
            }`}>
              <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block font-mono">
                COLOR PERSONALIZADO
              </label>
              <div className="flex items-center space-x-3">
                {/* Visual Picker */}
                <div className={`relative w-10 h-10 rounded-none overflow-hidden border transition shadow-inner ${
                  isDarkMode ? 'border-zinc-700 hover:border-zinc-500' : 'border-zinc-300 hover:border-zinc-400'
                }`}>
                  <input
                    type="color"
                    value={activeConfig.color}
                    onChange={(e) => applyChange({ color: e.target.value })}
                    className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer scale-125"
                  />
                </div>
                {/* Hex Text Box input */}
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-xs">#</span>
                  <input
                    type="text"
                    maxLength={7}
                    value={activeConfig.color.replace('#', '')}
                    onChange={(e) => {
                      const val = e.target.value.trim();
                      if (val.length <= 6) {
                        applyChange({ color: `#${val}` });
                      }
                    }}
                    placeholder="FFFFFF"
                    className={`w-full border text-xs pl-6 pr-3 py-2 rounded-none font-mono focus:outline-none transition-colors ${
                      isDarkMode 
                        ? 'bg-zinc-950 border-zinc-800 text-white focus:border-zinc-650' 
                        : 'bg-white border-zinc-300 text-zinc-800 focus:border-zinc-400'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: SPECIAL ELEMENTS ==================== */}
        {activeTab === 'elements' && (
          <div className="space-y-5">
            {/* Element selection list */}
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block px-1 font-mono">
                SELECCIONAR ELEMENTO DE LA FACHADA
              </label>
              <div className="grid grid-cols-3 gap-1">
                {SURFACES.filter((s) => s.category === 'elements').map((s) => {
                  const sConf = surfaces[s.id] || { color: '#B57E43' };
                  return (
                    <button
                      key={s.id}
                      onClick={() => onSelectSurface(s.id)}
                      className={`flex flex-col items-center p-2 rounded-none text-center transition border cursor-pointer ${
                        activeSurfaceId === s.id
                          ? isDarkMode 
                            ? 'bg-zinc-800 border-zinc-400 text-zinc-100 font-bold' 
                            : 'bg-zinc-200 border-zinc-550 text-zinc-950 font-bold'
                          : isDarkMode 
                            ? 'bg-zinc-950/30 border-zinc-800 text-zinc-400 hover:bg-zinc-800/20' 
                            : 'bg-zinc-50 border-zinc-200 text-zinc-500 hover:bg-zinc-100'
                      }`}
                    >
                      <div
                        className="w-6 h-6 rounded-none shadow border border-white/10 mb-1"
                        style={{ backgroundColor: sConf.color }}
                      />
                      <span className="text-[10px] font-medium leading-none truncate w-full block">
                        {s.name.replace(' de Cochera', '')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Element Color Palette Grid */}
            <div className={`border p-4 rounded-none space-y-4 transition-colors ${
              isDarkMode ? 'bg-zinc-950/30 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
            }`}>
              <div>
                <h4 className={`text-xs font-bold uppercase tracking-wider font-mono ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>
                  PALETA ESPECIAL DE ACCESORIOS
                </h4>
                <p className={`text-[10px] mb-3 leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Colores y acabados sugeridos para {activeSurface.name.toLowerCase()}.
                </p>
              </div>

              {/* Element Colors Grid list */}
              <div className="grid grid-cols-2 gap-2">
                {ELEMENT_COLORS[activeSurface.id as keyof typeof ELEMENT_COLORS]?.map((col) => {
                  const isActive = activeConfig.color.toLowerCase() === col.hex.toLowerCase();
                  return (
                    <button
                      key={col.hex}
                      onClick={() => onChangeSurface(activeSurface.id, { color: col.hex })}
                      className={`flex items-center space-x-2.5 p-2 rounded-none text-left transition border cursor-pointer ${
                        isActive
                          ? isDarkMode 
                            ? 'bg-zinc-800 text-white border border-zinc-400' 
                            : 'bg-zinc-200 text-zinc-955 border-zinc-500'
                          : isDarkMode 
                            ? 'bg-zinc-900/40 text-zinc-400 hover:bg-zinc-850 border border-zinc-850/60' 
                            : 'bg-white text-zinc-500 hover:bg-zinc-50 border border-zinc-200'
                      }`}
                    >
                      <div
                        className="w-5 h-5 rounded-none shadow-inner border border-white/10 shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: col.hex }}
                      >
                        {isActive && <Check className="w-3.5 h-3.5 text-zinc-900 filter drop-shadow-sm" />}
                      </div>
                      <div className="truncate">
                        <span className="text-[11px] font-medium block leading-tight truncate">{col.name}</span>
                        <span className="text-[9px] font-mono text-zinc-500 block leading-none mt-0.5">
                          {col.code}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Manual color override */}
              <div className={`pt-3 border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                <span className="text-[9px] text-zinc-500 block mb-2 uppercase font-bold font-mono">Pintura o herrería a medida:</span>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={activeConfig.color}
                    onChange={(e) => onChangeSurface(activeSurface.id, { color: e.target.value })}
                    className="w-8 h-8 rounded-none border-0 p-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    maxLength={7}
                    value={activeConfig.color}
                    onChange={(e) => onChangeSurface(activeSurface.id, { color: e.target.value })}
                    className={`border rounded-none px-2 py-1 text-xs font-mono w-24 focus:outline-none transition-colors ${
                      isDarkMode 
                        ? 'bg-zinc-950 border-zinc-800 text-white focus:border-zinc-600' 
                        : 'bg-white border-zinc-300 text-zinc-800 focus:border-zinc-400'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: PRESETS & ARCHITECTURAL STYLES ==================== */}
        {activeTab === 'presets' && (
          <div className="space-y-4">
            {/* MIS DISEÑOS GUARDADOS SECTION */}
            <div className="space-y-3.5">
              <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block px-1 font-mono">
                MIS DISEÑOS GUARDADOS
              </label>

              {/* Save Current Design Form */}
              <div className={`p-3.5 border space-y-2 transition-colors ${
                isDarkMode ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
              }`}>
                <span className={`text-[10px] font-bold block font-mono ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  GUARDAR CONFIGURACIÓN ACTUAL
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Nombre del diseño (ej: Mi Casa Arena)..."
                    value={newDesignName}
                    onChange={(e) => setNewDesignName(e.target.value)}
                    className={`flex-1 text-xs px-2.5 py-2 placeholder-zinc-500 focus:outline-none font-mono transition-colors border ${
                      isDarkMode 
                        ? 'bg-zinc-900 border-zinc-800 text-white focus:border-zinc-700' 
                        : 'bg-white border-zinc-300 text-zinc-800 focus:border-zinc-400'
                    }`}
                  />
                  <button
                    onClick={() => {
                      if (!newDesignName.trim()) {
                        alert('Por favor ingresa un nombre para el diseño.');
                        return;
                      }
                      onSaveDesign(newDesignName.trim());
                      setNewDesignName('');
                    }}
                    className={`font-bold px-3 py-2 text-xs uppercase tracking-wider cursor-pointer flex items-center gap-1 shrink-0 ${
                      isDarkMode 
                        ? 'bg-white hover:bg-zinc-200 text-zinc-950' 
                        : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                    }`}
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Guardar</span>
                  </button>
                </div>
              </div>

              {/* Saved Designs List */}
              <div className="space-y-2">
                {savedDesigns.length === 0 ? (
                  <div className={`text-center py-5 border border-dashed text-xs font-mono ${
                    isDarkMode ? 'border-zinc-800 bg-zinc-950/20 text-zinc-500' : 'border-zinc-300 bg-zinc-50/50 text-zinc-500'
                  }`}>
                    Aún no guardaste ningún diseño de fachada.
                  </div>
                ) : (
                  savedDesigns.map((d) => (
                    <div
                      key={d.id}
                      className={`border p-3 rounded-none flex flex-col transition-colors ${
                        isDarkMode ? 'bg-zinc-950/40 border-zinc-800/80' : 'bg-zinc-50/70 border-zinc-200'
                      }`}
                    >
                      {deletingDesignId === d.id ? (
                        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs font-bold font-mono ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>
                              ¿Seguro que querés eliminar "{d.name}"?
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <button
                              onClick={() => {
                                onDeleteDesign(d.id);
                                setDeletingDesignId(null);
                              }}
                              className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider bg-red-600 hover:bg-red-700 text-white cursor-pointer transition"
                            >
                              Eliminar
                            </button>
                            <button
                              onClick={() => setDeletingDesignId(null)}
                              className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider cursor-pointer transition border ${
                                isDarkMode 
                                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700' 
                                  : 'bg-white hover:bg-zinc-105 text-zinc-650 border-zinc-300'
                              }`}
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : overwritingDesignId === d.id ? (
                        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs font-bold font-mono ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}>
                              ¿Sobrescribir "{d.name}" con la casa actual?
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <button
                              onClick={() => {
                                onUpdateDesign(d.id, undefined, state.surfaces);
                                setOverwritingDesignId(null);
                              }}
                              className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider bg-amber-500 hover:bg-amber-600 text-white cursor-pointer transition"
                            >
                              Sobrescribir
                            </button>
                            <button
                              onClick={() => setOverwritingDesignId(null)}
                              className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider cursor-pointer transition border ${
                                isDarkMode 
                                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700' 
                                  : 'bg-white hover:bg-zinc-105 text-zinc-650 border-zinc-300'
                              }`}
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1.5 min-w-0 w-full sm:w-auto">
                            {editingDesignId === d.id ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editingName}
                                  onChange={(e) => setEditingName(e.target.value)}
                                  className={`text-xs font-bold font-mono px-2 py-1 focus:outline-none border ${
                                    isDarkMode 
                                      ? 'bg-zinc-900 border-zinc-700 text-white focus:border-zinc-500' 
                                      : 'bg-white border-zinc-350 text-zinc-900 focus:border-zinc-500'
                                  }`}
                                  autoFocus
                                />
                                <button
                                  onClick={() => {
                                    if (!editingName.trim()) return;
                                    onUpdateDesign(d.id, editingName.trim());
                                    setEditingDesignId(null);
                                  }}
                                  className="p-1 text-emerald-500 hover:bg-emerald-500/10 transition border border-transparent hover:border-emerald-500/20 cursor-pointer"
                                  title="Guardar nombre"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setEditingDesignId(null)}
                                  className="p-1 text-red-500 hover:bg-red-500/10 transition border border-transparent hover:border-red-500/20 cursor-pointer"
                                  title="Cancelar"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold truncate block ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>
                                  {d.name}
                                </span>
                                <button
                                  onClick={() => {
                                    setEditingDesignId(d.id);
                                    setEditingName(d.name);
                                  }}
                                  className={`p-1 transition rounded-none cursor-pointer ${
                                    isDarkMode ? 'text-zinc-500 hover:text-white' : 'text-zinc-400 hover:text-zinc-950'
                                  }`}
                                  title="Renombrar diseño"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                            <span className="text-[9px] text-zinc-500 font-mono block">
                              Creado: {d.date}
                            </span>
                            {/* Mini Color Swatches Preview */}
                            <div className="flex gap-1 pt-0.5">
                              {(Object.values(d.surfaces) as SurfaceConfig[]).slice(0, 5).map((s, idx) => (
                                <div
                                  key={idx}
                                  className="w-3 h-3 border border-white/5 shadow-inner"
                                  style={{ backgroundColor: s.color }}
                                  title={s.color}
                                />
                              ))}
                              {Object.keys(d.surfaces).length > 5 && (
                                <span className="text-[8px] text-zinc-500 font-mono leading-none flex items-center">
                                  +{Object.keys(d.surfaces).length - 5}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <button
                              onClick={() => onLoadDesign(d.id)}
                              className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider cursor-pointer transition border ${
                                isDarkMode 
                                  ? 'bg-zinc-800 hover:bg-white text-zinc-200 hover:text-zinc-950 border-zinc-700 hover:border-white' 
                                  : 'bg-white hover:bg-zinc-950 text-zinc-700 hover:text-white border-zinc-300 hover:border-zinc-950 shadow-sm'
                              }`}
                            >
                              Cargar
                            </button>
                            <button
                              onClick={() => {
                                setOverwritingDesignId(d.id);
                              }}
                              className={`p-1.5 cursor-pointer transition border border-transparent ${
                                isDarkMode 
                                  ? 'text-zinc-500 hover:text-amber-400 hover:bg-amber-500/10' 
                                  : 'text-zinc-400 hover:text-amber-650 hover:bg-amber-50'
                              }`}
                              title="Sobrescribir con colores actuales"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setDeletingDesignId(d.id);
                              }}
                              className={`p-1 cursor-pointer transition border border-transparent hover:border-red-900/30 ${
                                isDarkMode 
                                  ? 'text-zinc-500 hover:text-red-400 hover:bg-red-900/20' 
                                  : 'text-zinc-400 hover:text-red-650 hover:bg-red-50'
                              }`}
                              title="Eliminar diseño"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className={`border-t my-4 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`} />

            <div className={`p-3 rounded-none border text-[11px] leading-relaxed mb-1 font-mono transition-colors ${
              isDarkMode ? 'bg-zinc-950/20 border-zinc-850 text-zinc-400' : 'bg-zinc-50/50 border-zinc-200 text-zinc-500'
            }`}>
              SELECCIONA UNA COMPOSICIÓN DE DISEÑO DE AUTOR. ESTOS ESTILOS PREDEFINIDOS APLICAN MATERIALES EQUILIBRADOS EN TODOS LOS PLANOS.
            </div>

            <div className="space-y-2.5">
              {PRESETS.map((p) => {
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      // Apply entire preset configurations
                      Object.entries(p.surfaces).forEach(([surfId, surfConf]) => {
                        onChangeSurface(surfId, surfConf);
                      });
                    }}
                    className={`w-full p-3.5 rounded-none text-left transition duration-300 group flex items-start space-x-3.5 cursor-pointer border ${
                      isDarkMode 
                        ? 'bg-zinc-950/40 hover:bg-zinc-900/30 border-zinc-800 hover:border-zinc-500' 
                        : 'bg-zinc-50/60 hover:bg-zinc-100/50 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-none flex items-center justify-center shrink-0 border transition duration-300 ${
                      isDarkMode 
                        ? 'bg-zinc-800 text-zinc-300 border-zinc-700 group-hover:bg-white group-hover:text-zinc-950 group-hover:border-white' 
                        : 'bg-white text-zinc-500 border-zinc-200 group-hover:bg-zinc-950 group-hover:text-white group-hover:border-zinc-950 shadow-sm'
                    }`}>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm font-semibold tracking-tight transition leading-none ${
                          isDarkMode ? 'text-white' : 'text-zinc-900'
                        }`}>
                          {p.name}
                        </span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-none border uppercase shrink-0 ${
                          isDarkMode ? 'bg-zinc-800 text-zinc-400 border-zinc-700/60' : 'bg-zinc-100 text-zinc-500 border-zinc-250'
                        }`}>
                          ESTILO
                        </span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono font-medium block mt-1">
                        {p.style}
                      </span>
                      <p className={`text-xs mt-1.5 leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        {p.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: TECH SHEET & ESTIMATION ==================== */}
        {activeTab === 'budget' && (
          <div className="space-y-4">
            <div className="space-y-3">
              <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block px-1 font-mono">
                FICHA DE MATERIALES Y COLORES ELEGIDOS
              </span>
              <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                {SURFACES.map((it) => {
                  const itConf = surfaces[it.id] || { color: '#F1ECE1', texture: 'none' };
                  const texName = TEXTURES.find((t) => t.id === itConf.texture)?.name || 'Ninguna';
                  return (
                    <div
                      key={it.id}
                      className={`border p-2 rounded-none flex items-center justify-between text-xs transition-colors duration-250 ${
                        isDarkMode 
                          ? 'bg-zinc-950/30 border-zinc-850 text-zinc-300' 
                          : 'bg-zinc-50/50 border-zinc-200 text-zinc-800'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <div
                          className="w-5 h-5 rounded-none shadow-sm border border-white/10 shrink-0"
                          style={{ backgroundColor: itConf.color }}
                        />
                        <div className="truncate">
                          <span className={`font-semibold block truncate leading-tight ${isDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>{it.name}</span>
                          <span className="text-[10px] text-zinc-500 block leading-none mt-0.5">
                            Color: {itConf.color.toUpperCase()} • Revestimiento: {texName}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Export Trigger Button */}
              <button
                onClick={() => generateAndDownloadFicha(state)}
                className={`w-full font-bold py-2.5 px-4 rounded-none text-xs transition duration-200 flex items-center justify-center space-x-2 shadow cursor-pointer ${
                  isDarkMode 
                    ? 'bg-white hover:bg-zinc-200 text-zinc-950' 
                    : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Generar Ficha Técnica (Bajar PNG y PDF)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. ENVIRONMENTAL CONTROLS (ALWAYS VISIBLE FOOTER) */}
      <div className={`p-4 border-t space-y-3.5 shadow-2xl transition-colors duration-300 ${
        isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider font-mono">
            SIMULADOR DE ENTORNO
          </span>
          <button
            onClick={onResetToDefaults}
            className={`text-[10px] font-mono flex items-center transition cursor-pointer ${
              isDarkMode ? 'text-zinc-500 hover:text-white' : 'text-zinc-400 hover:text-zinc-950'
            }`}
            title="Restablecer colores originales"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            REINICIAR
          </button>
        </div>

        {/* Day / Sunset / Night Toggle */}
        <div className={`grid grid-cols-3 gap-1 p-1 rounded-none border transition-colors ${
          isDarkMode ? 'bg-zinc-900 border-zinc-850' : 'bg-white border-zinc-200'
        }`}>
          <button
            onClick={() => onChangeLightingMode('day')}
            className={`flex items-center justify-center py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-none transition cursor-pointer ${
              lightingMode === 'day'
                ? isDarkMode ? 'bg-white text-zinc-950 shadow' : 'bg-zinc-950 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5 mr-1" />
            Día
          </button>
          <button
            onClick={() => onChangeLightingMode('sunset')}
            className={`flex items-center justify-center py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-none transition cursor-pointer ${
              lightingMode === 'sunset'
                ? isDarkMode ? 'bg-zinc-800 text-zinc-100 border border-zinc-700 shadow' : 'bg-zinc-100 text-zinc-900 border border-zinc-350 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5 mr-1 animate-spin" style={{ animationDuration: '40s' }} />
            Ocaso
          </button>
          <button
            onClick={() => onChangeLightingMode('night')}
            className={`flex items-center justify-center py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-none transition cursor-pointer ${
              lightingMode === 'night'
                ? isDarkMode ? 'bg-zinc-950 text-zinc-200 border border-zinc-800 shadow' : 'bg-zinc-200 text-zinc-955 border border-zinc-300 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Moon className="w-3.5 h-3.5 mr-1" />
            Noche
          </button>
        </div>

        {/* Sconce Light Intensity control for Night Mode */}
        {lightingMode === 'night' && (
          <div className="flex items-center justify-center pt-1">
            <div className={`flex items-center space-x-2 px-3 py-1.5 border rounded-none transition-colors ${
              isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-250'
            }`}>
              <span className="text-[9px] text-zinc-400 font-bold uppercase font-mono">POTENCIA LUZ:</span>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={intensityOfLights}
                onChange={(e) => onChangeLightIntensity(parseFloat(e.target.value))}
                className={`w-14 h-1 rounded-none appearance-none cursor-pointer ${
                  isDarkMode ? 'accent-white bg-zinc-800' : 'accent-zinc-950 bg-zinc-200'
                }`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
