export type LightingMode = 'day' | 'sunset' | 'night';

export type TextureId = 'none' | 'stucco' | 'concrete' | 'brick' | 'vertical_wood' | 'slate_stone' | 'natural_stone';

export interface Texture {
  id: TextureId;
  name: string;
  description: string;
  thumbnail: string; // Tailwind class background or styling preview
}

export interface ColorItem {
  hex: string;
  name: string;
  code: string;
  category: string;
}

export interface ColorCategory {
  id: string;
  name: string;
  colors: ColorItem[];
}

export interface SurfaceInfo {
  id: string;
  name: string;
  category: 'walls' | 'elements';
  areaM2: number; // For paint calculation
  description: string;
}

export interface SurfaceConfig {
  color: string; // hex code
  texture: TextureId;
  textureOpacity: number; // 0 to 1
  textureScale: number; // 0.5 to 3
}

export interface AppState {
  surfaces: Record<string, SurfaceConfig>;
  activeSurfaceId: string;
  lightingMode: LightingMode;
  showGrid: boolean;
  intensityOfLights: number; // 0 to 1
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  style: string;
  surfaces: Record<string, Partial<SurfaceConfig>>;
}

export interface SavedDesign {
  id: string;
  name: string;
  surfaces: Record<string, SurfaceConfig>;
  date: string;
}

