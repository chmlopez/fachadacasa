import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, TextureId, SavedDesign } from './types';
import { INITIAL_SURFACES, SURFACES } from './data/architecturalData';
import { HouseVisualizer } from './components/HouseVisualizer';
import { Sidebar } from './components/Sidebar';
import { ExportModal } from './components/ExportModal';
import {
  Palette,
  Home,
  Info,
  HelpCircle,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Maximize2,
  Sun,
  Moon
} from 'lucide-react';

export default function App() {
  // 1. STATE INITIALIZATION
  const [state, setState] = useState<AppState>({
    surfaces: INITIAL_SURFACES,
    activeSurfaceId: 'wall_pb_izq',
    lightingMode: 'day',
    showGrid: false,
    intensityOfLights: 1.0,
  });

  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() => {
    const local = localStorage.getItem('archiviz_saved_designs');
    return local ? JSON.parse(local) : [];
  });

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // 2. STATE HANDLERS
  const handleUpdateSurface = (
    id: string,
    config: { color?: string; texture?: TextureId; textureOpacity?: number; textureScale?: number }
  ) => {
    setState((prev) => {
      const current = prev.surfaces[id] || { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 };
      return {
        ...prev,
        surfaces: {
          ...prev.surfaces,
          [id]: {
            ...current,
            ...config,
          },
        },
      };
    });
  };

  const handleUpdateAllWalls = (config: {
    color?: string;
    texture?: TextureId;
    textureOpacity?: number;
    textureScale?: number;
  }) => {
    setState((prev) => {
      const updatedSurfaces = { ...prev.surfaces };
      SURFACES.forEach((s) => {
        if (s.category === 'walls') {
          const current = prev.surfaces[s.id] || {
            color: '#F1ECE1',
            texture: 'none',
            textureOpacity: 0.4,
            textureScale: 1,
          };
          updatedSurfaces[s.id] = {
            ...current,
            ...config,
          };
        }
      });
      return {
        ...prev,
        surfaces: updatedSurfaces,
      };
    });
  };

  const handleSaveDesign = (name: string) => {
    const newDesign: SavedDesign = {
      id: Date.now().toString(),
      name,
      surfaces: state.surfaces,
      date: new Date().toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setSavedDesigns((prev) => {
      const updated = [newDesign, ...prev];
      localStorage.setItem('archiviz_saved_designs', JSON.stringify(updated));
      return updated;
    });
  };

  const handleLoadDesign = (id: string) => {
    const design = savedDesigns.find((d) => d.id === id);
    if (design) {
      setState((prev) => ({
        ...prev,
        surfaces: design.surfaces,
      }));
    }
  };

  const handleDeleteDesign = (id: string) => {
    setSavedDesigns((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      localStorage.setItem('archiviz_saved_designs', JSON.stringify(updated));
      return updated;
    });
  };

  const handleUpdateDesign = (id: string, name?: string, surfaces?: Record<string, any>) => {
    setSavedDesigns((prev) => {
      const updated = prev.map((d) => {
        if (d.id === id) {
          return {
            ...d,
            name: name !== undefined ? name : d.name,
            surfaces: surfaces !== undefined ? surfaces : d.surfaces,
            date: new Date().toLocaleDateString('es-AR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };
        }
        return d;
      });
      localStorage.setItem('archiviz_saved_designs', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectSurface = (id: string) => {
    setState((prev) => ({
      ...prev,
      activeSurfaceId: id,
    }));
  };

  const handleChangeLightingMode = (mode: 'day' | 'sunset' | 'night') => {
    setState((prev) => ({
      ...prev,
      lightingMode: mode,
    }));
  };

  const handleToggleGrid = () => {
    setState((prev) => ({
      ...prev,
      showGrid: !prev.showGrid,
    }));
  };

  const handleChangeLightIntensity = (val: number) => {
    setState((prev) => ({
      ...prev,
      intensityOfLights: val,
    }));
  };

  const handleResetToDefaults = () => {
    let shouldReset = false;
    try {
      shouldReset = window.confirm('¿Seguro que querés restablecer todos los muros a la pintura y texturas originales?');
    } catch (e) {
      // In some sandboxed iframes, window.confirm is blocked and throws an exception. 
      // In that case, we proceed with resetting directly.
      shouldReset = true;
    }

    if (shouldReset) {
      setState((prev) => ({
        ...prev,
        surfaces: INITIAL_SURFACES,
        activeSurfaceId: 'wall_pb_izq',
        lightingMode: 'day',
      }));
    }
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col p-4 md:p-6 transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-zinc-950 text-zinc-100 selection:bg-amber-500/30 selection:text-white' 
        : 'bg-zinc-100 text-zinc-900 selection:bg-amber-500/20 selection:text-zinc-900'
    }`}>
      
      {/* 1. TOP NAVIGATION / APP HEADER */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 px-2 gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-base md:text-xl font-light tracking-wide transition-colors">
            <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>Simulador de Fachada</span>
          </h1>
        </div>
        
        {/* Theme switch & Export button */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`flex items-center gap-2 px-3.5 py-2 border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              isDarkMode 
                ? 'bg-zinc-900 hover:bg-zinc-850 border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white' 
                : 'bg-white hover:bg-zinc-50 border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 shadow-sm'
            }`}
          >
            {isDarkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Modo Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-zinc-600" />
                <span>Modo Oscuro</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* 2. DASHBOARD MAIN CONTAINER */}
      <main className="flex-1 w-full flex flex-col lg:grid lg:grid-cols-12 gap-6 min-h-0">
        
        {/* LEFT & CENTER PANEL: WORKSPACE (COL: 8) */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          
          {/* Interactive House Vector Model */}
          <div className="flex-1 flex flex-col justify-center">
            <HouseVisualizer
              state={state}
              onChangeSurface={handleUpdateSurface}
              onSelectSurface={handleSelectSurface}
            />
          </div>

        </div>

        {/* RIGHT PANEL: SIDEBAR CONTROLS (COL: 4) */}
        <div className="lg:col-span-4 h-full flex flex-col">
          <Sidebar
            state={state}
            isDarkMode={isDarkMode}
            onChangeSurface={handleUpdateSurface}
            onSelectSurface={handleSelectSurface}
            onChangeLightingMode={handleChangeLightingMode}
            onToggleGrid={handleToggleGrid}
            onChangeLightIntensity={handleChangeLightIntensity}
            onResetToDefaults={handleResetToDefaults}
            onOpenExportModal={() => setIsExportOpen(true)}
            onUpdateAllWalls={handleUpdateAllWalls}
            savedDesigns={savedDesigns}
            onSaveDesign={handleSaveDesign}
            onLoadDesign={handleLoadDesign}
            onDeleteDesign={handleDeleteDesign}
            onUpdateDesign={handleUpdateDesign}
          />
        </div>

      </main>



      {/* 4. TECHNICAL SHEET / EXPORT PRINT MODAL */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        state={state}
      />
    </div>
  );
}
