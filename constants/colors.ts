import { TaskGradient } from '@/types/task';

export const Colors = {
  dark: {
    background: '#0A0A0A',
    surface: '#141414',
    surfaceElevated: '#1C1C1E',
    border: '#2C2C2E',
    text: '#F5F5F5',
    textSecondary: '#8E8E93',
    textTertiary: '#636366',
    accent: '#F59E0B',
    accentLight: '#FBBF24',
    success: '#34D399',
    danger: '#EF4444',
    tint: '#F59E0B',
    tabIconDefault: '#636366',
    tabIconSelected: '#F59E0B',
    cardShadow: 'rgba(0,0,0,0.3)',
  },
  light: {
    background: '#F8F7F4',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#E5E5EA',
    text: '#1C1C1E',
    textSecondary: '#8E8E93',
    textTertiary: '#AEAEB2',
    accent: '#E8930C',
    accentLight: '#F59E0B',
    success: '#10B981',
    danger: '#DC2626',
    tint: '#E8930C',
    tabIconDefault: '#AEAEB2',
    tabIconSelected: '#E8930C',
    cardShadow: 'rgba(0,0,0,0.06)',
  },
};

export const TASK_GRADIENTS: TaskGradient[] = [
  { id: 'amber_fire', colors: ['#F59E0B', '#EF4444'] },
  { id: 'sunset', colors: ['#F97316', '#EC4899'] },
  { id: 'ocean', colors: ['#06B6D4', '#3B82F6'] },
  { id: 'emerald', colors: ['#10B981', '#059669'] },
  { id: 'violet', colors: ['#8B5CF6', '#6366F1'] },
  { id: 'rose', colors: ['#F43F5E', '#E11D48'] },
  { id: 'teal_lime', colors: ['#14B8A6', '#84CC16'] },
  { id: 'indigo_pink', colors: ['#6366F1', '#EC4899'] },
  { id: 'sky', colors: ['#38BDF8', '#818CF8'] },
  { id: 'peach', colors: ['#FB923C', '#FBBF24'] },
  { id: 'berry', colors: ['#A855F7', '#EC4899'] },
  { id: 'forest', colors: ['#22C55E', '#16A34A'] },
  { id: 'coral', colors: ['#FF6B6B', '#FFA07A'] },
  { id: 'midnight', colors: ['#1E3A5F', '#4A90D9'] },
  { id: 'lavender', colors: ['#C084FC', '#818CF8'] },
  { id: 'mint', colors: ['#6EE7B7', '#34D399'] },
];

export const TASK_ICONS = [
  'Flame', 'Zap', 'Heart', 'Star', 'Sun', 'Moon',
  'Target', 'Trophy', 'Award', 'Crown', 'Dumbbell', 'Bike',
  'BookOpen', 'Pencil', 'Code', 'Music', 'Palette', 'Camera',
  'Coffee', 'Apple', 'Leaf', 'Droplets', 'Wind', 'Brain',
  'Eye', 'Smile', 'HandMetal', 'Timer', 'Clock', 'Bell',
  'Shield', 'Lock', 'Ban', 'CircleOff', 'ShieldOff', 'XCircle',
  'Footprints', 'Dog', 'Cat', 'Fish',
  'Wallet', 'PiggyBank', 'TrendingUp', 'BarChart3',
  'Home', 'Briefcase', 'GraduationCap', 'Lightbulb',
];

export const CATEGORIES = [
  'Health',
  'Fitness',
  'Learning',
  'Mindfulness',
  'Productivity',
  'Religious',
  'Social',
  'Creative',
  'Finance',
  'Self-Care',
  'Other',
];

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export default Colors;
