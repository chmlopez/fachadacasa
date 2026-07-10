import { ColorCategory, Texture, SurfaceInfo, Preset, SurfaceConfig } from '../types';

export const COLOR_CATEGORIES: ColorCategory[] = [
  {
    id: 'neutrals',
    name: 'Blancos & Neutros Cálidos',
    colors: [
      { hex: '#F9F9F6', name: 'Blanco Tiza', code: 'SW 7005', category: 'neutrals' },
      { hex: '#F1ECE1', name: 'Blanco Hueso', code: 'SW 7562', category: 'neutrals' },
      { hex: '#EADFCD', name: 'Beige Almendra', code: 'SW 7566', category: 'neutrals' },
      { hex: '#E5DCCB', name: 'Beige Arena', code: 'SW 7524', category: 'neutrals' },
      { hex: '#DDD2BE', name: 'Gris Cenia', code: 'SW 7541', category: 'neutrals' },
    ],
  },
  {
    id: 'grays',
    name: 'Grises & Urbanos',
    colors: [
      { hex: '#CBD1D2', name: 'Gris Platino', code: 'SW 7649', category: 'grays' },
      { hex: '#9EA3A5', name: 'Gris Cemento', code: 'SW 7016', category: 'grays' },
      { hex: '#747A7D', name: 'Gris Urbano', code: 'SW 7017', category: 'grays' },
      { hex: '#44494C', name: 'Gris Grafito', code: 'SW 7020', category: 'grays' },
      { hex: '#232528', name: 'Negro Carbón', code: 'SW 6258', category: 'grays' },
    ],
  },
  {
    id: 'earth',
    name: 'Tierra & Orgánicos',
    colors: [
      { hex: '#B37C57', name: 'Arcilla Natural', code: 'SW 6613', category: 'earth' },
      { hex: '#C36F4E', name: 'Terracota Suave', code: 'SW 6614', category: 'earth' },
      { hex: '#D19E5B', name: 'Ocre Dorado', code: 'SW 6675', category: 'earth' },
      { hex: '#8B5E3C', name: 'Marrón Canela', code: 'SW 6096', category: 'earth' },
      { hex: '#5D4037', name: 'Café Expreso', code: 'SW 6006', category: 'earth' },
    ],
  },
  {
    id: 'designer',
    name: 'Vanguardia & Tendencias',
    colors: [
      { hex: '#1E2B38', name: 'Azul Oxford', code: 'SW 6244', category: 'designer' },
      { hex: '#4B5340', name: 'Verde Oliva', code: 'SW 7734', category: 'designer' },
      { hex: '#2D4036', name: 'Verde Foresta', code: 'SW 6188', category: 'designer' },
      { hex: '#904D30', name: 'Cobre Oxidado', code: 'SW 6615', category: 'designer' },
      { hex: '#607D8B', name: 'Azul Pizarra', code: 'SW 6235', category: 'designer' },
    ],
  },
];

export const ELEMENT_COLORS = {
  puerta: [
    { hex: '#B57E43', name: 'Roble Natural', code: 'MAD-01' },
    { hex: '#8B3C1A', name: 'Cedro Colorado', code: 'MAD-02' },
    { hex: '#52361C', name: 'Nogal Oscuro', code: 'MAD-03' },
    { hex: '#1A1A1A', name: 'Negro Forja', code: 'MET-01' },
    { hex: '#ECEFF1', name: 'Blanco Satinado', code: 'MET-02' },
  ],
  marcos: [
    { hex: '#FFFFFF', name: 'Blanco Alum', code: 'ALU-01' },
    { hex: '#222222', name: 'Negro Mate', code: 'ALU-02' },
    { hex: '#4A3C31', name: 'Bronce Anodizado', code: 'ALU-03' },
    { hex: '#C0C0C0', name: 'Aluminio Natural', code: 'ALU-04' },
  ],
  pergola: [
    { hex: '#3E2723', name: 'Madera Lapacho', code: 'PER-01' },
    { hex: '#2E3033', name: 'Gris Antracita', code: 'PER-02' },
    { hex: '#1A1A1A', name: 'Negro Estructural', code: 'PER-03' },
    { hex: '#FFFFFF', name: 'Blanco Estructural', code: 'PER-04' },
  ]
};

export const TEXTURES: Texture[] = [
  { id: 'none', name: 'Liso', description: 'Acabado de pintura mate liso convencional', thumbnail: 'bg-gray-100 border' },
  { id: 'stucco', name: 'Revoque Fino', description: 'Textura de yeso o revoque fino cementicio (Stucco)', thumbnail: 'bg-amber-50/10' },
  { id: 'concrete', name: 'Hormigón Visto', description: 'Paneles de hormigón arquitectónico moderno con juntas y conos', thumbnail: 'bg-zinc-300' },
  { id: 'brick', name: 'Ladrillo Visto', description: 'Traba de ladrillos tradicionales con junta de mortero gris', thumbnail: 'bg-red-800' },
  { id: 'vertical_wood', name: 'Siding de Madera', description: 'Listones verticales continuos de madera natural', thumbnail: 'bg-amber-700' },
  { id: 'slate_stone', name: 'Piedra Pizarra', description: 'Revestimiento de lajas delgadas e irregulares de piedra pizarra oscura', thumbnail: 'bg-slate-700' },
  { id: 'natural_stone', name: 'Piedra San Luis', description: 'Bloques rústicos e irregulares de piedra natural de cantera', thumbnail: 'bg-stone-400' },
];

export const SURFACES: SurfaceInfo[] = [
  {
    id: 'wall_pb_izq',
    name: 'Muro Principal Planta Baja',
    category: 'walls',
    areaM2: 22.5,
    description: 'Bloque frontal de planta baja que enmarca el ventanal izquierdo principal.'
  },
  {
    id: 'wall_pa_izq',
    name: 'Muro Planta Alta Izquierdo',
    category: 'walls',
    areaM2: 14.2,
    description: 'Bloque del primer piso sobre el volumen principal de planta baja.'
  },
  {
    id: 'wall_pa_izq_fondo',
    name: 'Muro Planta Alta Extremo Izq.',
    category: 'walls',
    areaM2: 5.8,
    description: 'Pequeño volumen recesado en el lateral izquierdo que otorga volumetría.'
  },
  {
    id: 'wall_pa_centro',
    name: 'Muro Planta Alta Centro',
    category: 'walls',
    areaM2: 12.0,
    description: 'Volumen central superior que se encuentra sobre la puerta de ingreso principal.'
  },
  {
    id: 'wall_col_centro',
    name: 'Columna Central Principal',
    category: 'walls',
    areaM2: 16.5,
    description: 'Columna/Pilar vertical de gran altura que aloja el ventanal alargado.'
  },
  {
    id: 'wall_pa_der',
    name: 'Muro Planta Alta Derecho',
    category: 'walls',
    areaM2: 18.2,
    description: 'Muro de fondo en planta alta, ubicado por detrás del alero de cochera.'
  },
  {
    id: 'wall_receso_puerta',
    name: 'Muro Receso de Puerta',
    category: 'walls',
    areaM2: 9.6,
    description: 'Pared interna en la que se empotra la puerta de entrada, protegida de la intemperie.'
  },
  {
    id: 'wall_lateral_izq_prof',
    name: 'Lateral Izquierdo (Grosor)',
    category: 'walls',
    areaM2: 4.5,
    description: 'Grosor de pared del bloque principal de planta baja que ingresa al receso de acceso.'
  },
  {
    id: 'puerta',
    name: 'Puerta Principal',
    category: 'elements',
    areaM2: 2.8,
    description: 'Puerta de acceso de dos hojas o con paño lateral vidriado.'
  },
  {
    id: 'marcos',
    name: 'Marcos de Ventanas',
    category: 'elements',
    areaM2: 0,
    description: 'Perfiles de aluminio de todas las aberturas de la fachada.'
  },
  {
    id: 'pergola',
    name: 'Pérgola de Cochera',
    category: 'elements',
    areaM2: 12.0,
    description: 'Viga principal y postes de soporte de la cochera abierta.'
  },
  {
    id: 'escalera',
    name: 'Escalera de Entrada y Vereda',
    category: 'elements',
    areaM2: 8.5,
    description: 'Peldaños peatonales principales que conectan la vereda con la puerta de acceso.'
  },
];

export const INITIAL_SURFACES: Record<string, SurfaceConfig> = {
  wall_pb_izq: { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
  wall_pa_izq: { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
  wall_pa_izq_fondo: { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
  wall_pa_centro: { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
  wall_col_centro: { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
  wall_pa_der: { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
  wall_receso_puerta: { color: '#F1ECE1', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
  wall_lateral_izq_prof: { color: '#E5DCCB', texture: 'none', textureOpacity: 0.4, textureScale: 1 }, // Default darker shadow color
  puerta: { color: '#B57E43', texture: 'none', textureOpacity: 1, textureScale: 1 },
  marcos: { color: '#FFFFFF', texture: 'none', textureOpacity: 1, textureScale: 1 },
  pergola: { color: '#3E2723', texture: 'none', textureOpacity: 1, textureScale: 1 },
  escalera: { color: '#475569', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
};

export const PRESETS: Preset[] = [
  {
    id: 'nordico',
    name: 'Nórdico Orgánico',
    description: 'Un estilo cálido y contemporáneo que combina revoques claros, madera natural y herrería oscura.',
    style: 'Estilo Nórdico / Warm Minimalist',
    surfaces: {
      wall_pb_izq: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
      wall_pa_izq: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
      wall_pa_izq_fondo: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
      wall_pa_centro: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
      wall_col_centro: { color: '#B57E43', texture: 'vertical_wood', textureOpacity: 0.7, textureScale: 1 }, // Wood Pillar accent!
      wall_pa_der: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
      wall_receso_puerta: { color: '#B57E43', texture: 'vertical_wood', textureOpacity: 0.7, textureScale: 1 }, // Wood recess accent
      wall_lateral_izq_prof: { color: '#9E988D', texture: 'none', textureOpacity: 0.4, textureScale: 1 },
      puerta: { color: '#B57E43', texture: 'none' },
      marcos: { color: '#222222', texture: 'none' },
      pergola: { color: '#2E3033', texture: 'none' },
      escalera: { color: '#475569', texture: 'none' },
    }
  },
  {
    id: 'rustico_moderno',
    name: 'Rústico Moderno',
    description: 'Fusión de piedra natural de cantera y revoques texturados en tonos arena que conectan con la naturaleza.',
    style: 'Estilo Rústico / Orgánico',
    surfaces: {
      wall_pb_izq: { color: '#E5DCCB', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      wall_pa_izq: { color: '#E5DCCB', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      wall_pa_izq_fondo: { color: '#E5DCCB', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      wall_pa_centro: { color: '#E5DCCB', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      wall_col_centro: { color: '#DDD2BE', texture: 'natural_stone', textureOpacity: 0.8, textureScale: 1.2 }, // Natural stone pillar
      wall_pa_der: { color: '#EADFCD', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      wall_receso_puerta: { color: '#DDD2BE', texture: 'natural_stone', textureOpacity: 0.8, textureScale: 1.2 },
      wall_lateral_izq_prof: { color: '#BCAFA4', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      puerta: { color: '#52361C', texture: 'none' }, // Dark walnut door
      marcos: { color: '#4A3C31', texture: 'none' }, // Bronze frames
      pergola: { color: '#3E2723', texture: 'none' },
      escalera: { color: '#8B5E3C', texture: 'none' },
    }
  },
  {
    id: 'minimalista_puro',
    name: 'Monocromo Minimalista',
    description: 'Máxima sofisticación utilizando blanco puro de alta reflectividad combinado con contrastes en gris carbón profundo.',
    style: 'Estilo Minimalista de Alta Gama',
    surfaces: {
      wall_pb_izq: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.3, textureScale: 1 },
      wall_pa_izq: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.3, textureScale: 1 },
      wall_pa_izq_fondo: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.3, textureScale: 1 },
      wall_pa_centro: { color: '#232528', texture: 'none', textureOpacity: 0.5, textureScale: 1 }, // Charcoal accent
      wall_col_centro: { color: '#F9F9F6', texture: 'none', textureOpacity: 0.3, textureScale: 1 },
      wall_pa_der: { color: '#232528', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      wall_receso_puerta: { color: '#232528', texture: 'none', textureOpacity: 0.5, textureScale: 1 },
      wall_lateral_izq_prof: { color: '#C8C8BF', texture: 'none', textureOpacity: 0.3, textureScale: 1 },
      puerta: { color: '#B57E43', texture: 'none' }, // Wood door to break the monochrome and add warmth
      marcos: { color: '#222222', texture: 'none' },
      pergola: { color: '#2E3033', texture: 'none' },
      escalera: { color: '#232528', texture: 'none' },
    }
  },
  {
    id: 'mediterraneo',
    name: 'Mediterráneo Suave',
    description: 'Colores cálidos inspirados en el mar, arena y sol. Revoques finos color crema con herrería clara y tonos terracota.',
    style: 'Estilo Mediterráneo de Costa',
    surfaces: {
      wall_pb_izq: { color: '#EADFCD', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 },
      wall_pa_izq: { color: '#EADFCD', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 },
      wall_pa_izq_fondo: { color: '#EADFCD', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 },
      wall_pa_centro: { color: '#C36F4E', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 }, // Terracotta accent center
      wall_col_centro: { color: '#EADFCD', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 },
      wall_pa_der: { color: '#EADFCD', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 },
      wall_receso_puerta: { color: '#E5DCCB', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 },
      wall_lateral_izq_prof: { color: '#BBAE9A', texture: 'none', textureOpacity: 0.6, textureScale: 0.8 },
      puerta: { color: '#B57E43', texture: 'none' },
      marcos: { color: '#FFFFFF', texture: 'none' }, // White frames
      pergola: { color: '#FFFFFF', texture: 'none' }, // White pergola
      escalera: { color: '#E5DCCB', texture: 'none' },
    }
  }
];
