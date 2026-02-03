
import { DimensionConfig } from './types';

export const DIMENSIONS: DimensionConfig[] = [
  { key: 'music', label: '音乐与文本创作', weight: 0.25, color: '#3b82f6', icon: 'fa-music' },
  { key: 'tech', label: 'AIGC 技术应用', weight: 0.25, color: '#8b5cf6', icon: 'fa-microchip' },
  { key: 'fusion', label: '视听融合度', weight: 0.1, color: '#10b981', icon: 'fa-wave-square' },
  { key: 'creative', label: '叙事、创意表现', weight: 0.15, color: '#f59e0b', icon: 'fa-lightbulb' },
  { key: 'art', label: '美术风格与视觉语言', weight: 0.15, color: '#ec4899', icon: 'fa-palette' },
];

export const WEIGHT_MUSIC = 0.25;
export const WEIGHT_TECH = 0.25;
export const WEIGHT_FUSION = 0.1;
export const WEIGHT_CREATIVE = 0.15;
export const WEIGHT_ART = 0.15;

export const GEMINI_MODEL = 'gemini-3-pro-preview';
