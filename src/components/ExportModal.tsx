import React, { useRef } from 'react';
import { X, Printer, FileCheck, Hammer, Sparkles, Paintbrush } from 'lucide-react';
import { AppState } from '../types';
import { COLOR_CATEGORIES, TEXTURES, SURFACES } from '../data/architecturalData';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: AppState;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, state }) => {
  const { surfaces } = state;
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // Compute values
  let totalWallArea = 0;
  const listItems: { name: string; area: number; colorHex: string; colorName: string; colorCode: string; textureName: string; liters: number }[] = [];

  SURFACES.forEach((s) => {
    const config = surfaces[s.id] || { color: '#F1ECE1', texture: 'none' };
    
    // Find color catalog details
    let colorName = 'Personalizado';
    let colorCode = 'CUSTOM';
    
    // Look in categories
    COLOR_CATEGORIES.forEach((cat) => {
      const match = cat.colors.find((c) => c.hex.toLowerCase() === config.color.toLowerCase());
      if (match) {
        colorName = match.name;
        colorCode = match.code;
      }
    });

    // Check specific element lists
    if (s.id === 'puerta') {
      const match = [
        { hex: '#B57E43', name: 'Roble Natural', code: 'MAD-01' },
        { hex: '#8B3C1A', name: 'Cedro Colorado', code: 'MAD-02' },
        { hex: '#52361C', name: 'Nogal Oscuro', code: 'MAD-03' },
        { hex: '#1A1A1A', name: 'Negro Forja', code: 'MET-01' },
        { hex: '#ECEFF1', name: 'Blanco Satinado', code: 'MET-02' },
      ].find((c) => c.hex.toLowerCase() === config.color.toLowerCase());
      if (match) {
        colorName = match.name;
        colorCode = match.code;
      }
    } else if (s.id === 'marcos') {
      const match = [
        { hex: '#FFFFFF', name: 'Blanco Alum', code: 'ALU-01' },
        { hex: '#222222', name: 'Negro Mate', code: 'ALU-02' },
        { hex: '#4A3C31', name: 'Bronce Anodizado', code: 'ALU-03' },
        { hex: '#C0C0C0', name: 'Aluminio Natural', code: 'ALU-04' },
      ].find((c) => c.hex.toLowerCase() === config.color.toLowerCase());
      if (match) {
        colorName = match.name;
        colorCode = match.code;
      }
    } else if (s.id === 'pergola') {
      const match = [
        { hex: '#3E2723', name: 'Madera Lapacho', code: 'PER-01' },
        { hex: '#2E3033', name: 'Gris Antracita', code: 'PER-02' },
        { hex: '#1A1A1A', name: 'Negro Estructural', code: 'PER-03' },
        { hex: '#FFFFFF', name: 'Blanco Estructural', code: 'PER-04' },
      ].find((c) => c.hex.toLowerCase() === config.color.toLowerCase());
      if (match) {
        colorName = match.name;
        colorCode = match.code;
      }
    }

    const textureName = TEXTURES.find((t) => t.id === config.texture)?.name || 'Liso';
    const liters = s.category === 'walls' ? Math.round((s.areaM2 / 6) * 10) / 10 : 0;

    if (s.category === 'walls') {
      totalWallArea += s.areaM2;
    }

    listItems.push({
      name: s.name,
      area: s.areaM2,
      colorHex: config.color,
      colorName,
      colorCode,
      textureName,
      liters,
    });
  });

  const totalLiters = Math.round((totalWallArea / 6) * 10) / 10;
  const bigBuckets = Math.floor(totalLiters / 20);
  const smallCans = Math.ceil((totalLiters % 20) / 4);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/85 backdrop-blur-md animate-fade-in">
      {/* Print Specific CSS Styles injected dynamically */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-none shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-zinc-950 border-b border-zinc-800">
          <div className="flex items-center space-x-2.5">
            <div className="bg-zinc-850 p-1.5 rounded-none border border-zinc-750">
              <FileCheck className="w-5 h-5 text-zinc-300" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Especificaciones de Obra</h3>
              <p className="text-[10px] text-zinc-400 leading-none mt-1 font-mono uppercase">Cálculos de material y códigos de pintura</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-none text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Printable Document Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" id="print-area" ref={printAreaRef}>
          {/* Document Header (Branded) */}
          <div className="flex justify-between items-start border-b border-zinc-800 pb-5">
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight flex items-center print:text-black font-mono uppercase">
                <Paintbrush className="w-4 h-4 mr-2 text-zinc-400 print:text-zinc-600 shrink-0" />
                FICHA TÉCNICA DE PINTURA
              </h1>
              <p className="text-[10px] text-zinc-400 mt-1.5 font-mono uppercase print:text-slate-600">
                PROYECTO: FACHADA RESIDENCIAL EN CONSTRUCCIÓN
              </p>
            </div>
            <div className="text-right text-[10px] text-zinc-500 font-mono print:text-slate-600 uppercase">
              <p>Fecha: {new Date().toLocaleDateString('es-AR')}</p>
              <p>Estudio de Arquitectura: Propio</p>
            </div>
          </div>

          {/* Detailed breakdown table */}
          <div className="space-y-2.5">
            <h2 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 print:text-black font-mono">
              Detalle de Aplicación por Superficie
            </h2>
            <div className="border border-zinc-800 rounded-none overflow-hidden print:border-slate-300">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 text-[9px] uppercase font-bold text-zinc-400 tracking-wider border-b border-zinc-800 print:bg-slate-100 print:text-black print:border-slate-300">
                    <th className="py-2.5 px-4 font-mono">Superficie</th>
                    <th className="py-2.5 px-3 font-mono">Muestra</th>
                    <th className="py-2.5 px-3 font-mono">Color / Revestimiento</th>
                    <th className="py-2.5 px-3 font-mono">Cód. Color</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300 print:divide-slate-200 print:text-black">
                  {listItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-zinc-900/10 print:hover:bg-transparent">
                      <td className="py-3 px-4 font-medium">{item.name}</td>
                      <td className="py-3 px-3">
                        <div
                          className="w-8 h-5 rounded-none border border-white/10 shadow-sm print:border-slate-400"
                          style={{ backgroundColor: item.colorHex }}
                        />
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold block">{item.colorName}</span>
                        <span className="text-[10px] text-zinc-500 block font-mono">{item.textureName}</span>
                      </td>
                      <td className="py-3 px-3 font-mono text-zinc-400 print:text-slate-600">{item.colorCode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Guidelines notes */}
          <div className="bg-zinc-950/40 border border-zinc-800 p-4 rounded-none text-[11px] text-zinc-400 leading-relaxed print:bg-slate-50 print:border-slate-300 print:text-slate-700">
            <h4 className="font-bold text-white mb-1.5 flex items-center print:text-black uppercase tracking-wider font-mono text-xs">
              <Hammer className="w-3.5 h-3.5 mr-1 text-zinc-400 shrink-0" />
              Especificaciones de Aplicación de Obra (Consejos para Pintor)
            </h4>
            <ul className="list-disc pl-4 space-y-1 font-mono text-[10px]">
              <li>
                <strong>Preparación de Superficie:</strong> Todos los muros nuevos de revoque fino deben secar al menos 28 días antes de pintar. Aplicar fijador sellador acrílico diluido antes de pintar para homogeneizar la absorción de los muros.
              </li>
              <li>
                <strong>Revestimientos Texturados:</strong> Para texturas tipo Stucco, Hormigón o Piedra con bases acrílicas, aplicar con rodillo de pelo largo o llana metálica según el acabado deseado para resaltar el relieve.
              </li>
              <li>
                <strong>Elementos Especiales:</strong> Las aberturas de aluminio pintado o anodizado deben enmascararse completamente con cinta de papel de obra. La puerta principal requiere 3 capas de laca poliuretánica satinada filtro solar (UV).
              </li>
            </ul>
          </div>
        </div>

        {/* Action button footer */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex justify-end space-x-3 no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition rounded-none"
          >
            Cerrar
          </button>
          <button
            onClick={handlePrint}
            className="bg-white hover:bg-zinc-200 text-zinc-950 font-bold px-5 py-2 rounded-none text-xs transition flex items-center space-x-2 shadow active:translate-y-[1px]"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir o Guardar en PDF</span>
          </button>
        </div>

      </div>
    </div>
  );
};
