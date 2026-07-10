import { jsPDF } from 'jspdf';
import { AppState } from '../types';
import { COLOR_CATEGORIES, TEXTURES, SURFACES } from '../data/architecturalData';

// Helper to darken/lighten colors (same as shadeColor in HouseVisualizer)
function shadeColor(color: string, percent: number): string {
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

export function generateAndDownloadFicha(state: AppState) {
  const { surfaces, lightingMode } = state;

  // 1. Get the SVG element
  const svgElement = document.getElementById('facade-svg') as unknown as SVGSVGElement | null;
  if (!svgElement) {
    alert('Error: No se encontró la imagen de la casa.');
    return;
  }

  // 2. Clone and convert SVG to XML string
  const serializer = new XMLSerializer();
  let svgString = serializer.serializeToString(svgElement);

  // Create a Blob and Object URL from the SVG
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;

  img.onload = () => {
    // 3. Render SVG onto Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 2000; // High resolution
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      alert('Error al inicializar el motor de renderizado de imagen.');
      return;
    }

    // Fill with background color if needed (SVG contains background tree/sky layer)
    ctx.drawImage(img, 0, 0, 2000, 1200);

    // Get PNG data URL
    const pngDataUrl = canvas.toDataURL('image/png');

    // 4. Download Standalone PNG Image
    const pngLink = document.createElement('a');
    pngLink.href = pngDataUrl;
    pngLink.download = `Fachada_Diseño_${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(pngLink);
    pngLink.click();
    document.body.removeChild(pngLink);

    // 5. Generate and Download PDF Report
    generatePdfReport(state, pngDataUrl);

    // Revoke object URL
    URL.revokeObjectURL(url);
  };

  img.onerror = (err) => {
    console.error('Error rendering SVG to Image:', err);
    // Fallback: Generate PDF without image if image rendering fails
    generatePdfReport(state, null);
    URL.revokeObjectURL(url);
  };
}

function generatePdfReport(state: AppState, imageBase64: string | null) {
  const { surfaces, lightingMode } = state;

  // Create A4 PDF in portrait mode
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Base configurations
  const pageWith = 210;
  const pageHeight = 297;
  const margin = 15;
  let currentY = 18;

  // Colors
  const primaryColor = [15, 23, 42]; // slate-900
  const secondaryColor = [71, 85, 105]; // slate-600
  const accentColor = [245, 158, 11]; // amber-500
  const borderColor = [226, 232, 240]; // slate-200

  // Title / Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWith, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('FICHA TÉCNICA - SIMULADOR DE FACHADA', margin, currentY);

  currentY += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 200, 200);
  doc.text(`PROYECTO: FACHADA RESIDENCIAL EN CONSTRUCCIÓN  |  FECHA: ${new Date().toLocaleDateString('es-AR')}`, margin, currentY);

  currentY = 40;

  // Embed image if available
  if (imageBase64) {
    // We want the image to stretch across the page width
    const imgWidth = pageWith - (margin * 2); // 180mm
    const imgHeight = (imgWidth * 600) / 1000; // Keep aspect ratio (1000:600) -> 108mm
    
    // Draw card border for image
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setFillColor(250, 250, 250);
    doc.rect(margin - 1, currentY - 1, imgWidth + 2, imgHeight + 2, 'FD');

    // Draw the image
    doc.addImage(imageBase64, 'PNG', margin, currentY, imgWidth, imgHeight);
    currentY += imgHeight + 10;
  } else {
    currentY += 5;
  }

  // Section: Surface & Colors breakdown
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('DETALLE DE REVESTIMIENTOS Y COLORES SELECCIONADOS', margin, currentY);
  
  currentY += 4;
  doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.setLineWidth(0.8);
  doc.line(margin, currentY, margin + 40, currentY);
  
  currentY += 6;

  // Table header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, currentY, pageWith - (margin * 2), 8, 'F');
  
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Superficie', margin + 4, currentY + 5.5);
  doc.text('Muestra', margin + 70, currentY + 5.5);
  doc.text('Color / Revestimiento', margin + 90, currentY + 5.5);
  doc.text('Cód. Color', margin + 145, currentY + 5.5);

  currentY += 8;

  // Populate list items with color matching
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
    } else if (s.id === 'escalera') {
      // Escalera custom defaults if customized
      if (config.color === '#475569') {
        colorName = 'Gris Pizarra';
        colorCode = 'ESC-01';
      }
    }

    const textureName = TEXTURES.find((t) => t.id === config.texture)?.name || 'Liso';

    // Print Row
    // Row border bottom
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.2);
    doc.line(margin, currentY + 10, pageWith - margin, currentY + 10);

    // Texts
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    
    // Wrap surface name if too long
    const shortName = s.name.length > 35 ? s.name.substring(0, 32) + '...' : s.name;
    doc.text(shortName, margin + 4, currentY + 6);

    // Color swatch box
    const hexColor = config.color;
    // convert hex to rgb
    let r = 241, g = 236, b = 225;
    if (hexColor.startsWith('#')) {
      const bigint = parseInt(hexColor.slice(1), 16);
      r = (bigint >> 16) & 255;
      g = (bigint >> 8) & 255;
      b = bigint & 255;
    }
    doc.setFillColor(r, g, b);
    doc.setDrawColor(200, 200, 200);
    doc.rect(margin + 70, currentY + 2.5, 12, 5, 'FD');

    // Details
    doc.text(colorName, margin + 90, currentY + 4.5);
    doc.setFontSize(7);
    doc.setTextColor(115, 115, 115);
    doc.text(`Revestimiento: ${textureName}`, margin + 90, currentY + 8);
    
    doc.setFontSize(8);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(colorCode, margin + 145, currentY + 6);

    currentY += 10;
    
    // Page break handling
    if (currentY > pageHeight - 45) {
      doc.addPage();
      currentY = 20;
      
      // Reprint header
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, pageWith, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('DETALLE DE REVESTIMIENTOS Y COLORES SELECCIONADOS (CONT.)', margin, 8);
      currentY = 25;
    }
  });

  currentY += 6;

  // Guidelines notes
  doc.setFillColor(250, 250, 250);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.4);
  doc.rect(margin, currentY, pageWith - (margin * 2), 35, 'FD');

  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('ESPECIFICACIONES Y CONSEJOS DE APLICACIÓN DE OBRA', margin + 4, currentY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  
  const textLines = [
    '- Preparacion de Superficie: Todos los muros nuevos de revoque fino deben secar al menos 28 dias.',
    '- Revestimientos Texturados: Para texturas tipo Stucco o Lajas con bases acrilicas, aplicar con llana o rodillo.',
    '- Elementos Especiales: Las aberturas de aluminio deben protegerse. La puerta requiere laca poliuretanica UV.',
    '- Escalera y Vereda: Limpiar profundamente de polvo y grasa antes de aplicar pintura de transito de alta resistencia.'
  ];

  textLines.forEach((line, idx) => {
    doc.text(line, margin + 4, currentY + 12 + (idx * 5));
  });

  // Footer note
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Documento generado de forma digital en el Simulador de Fachadas - ${new Date().toLocaleTimeString('es-AR')}`, margin, pageHeight - 10);

  // Download PDF
  doc.save(`Ficha_Tecnica_Fachada_${new Date().toISOString().slice(0, 10)}.pdf`);
}
