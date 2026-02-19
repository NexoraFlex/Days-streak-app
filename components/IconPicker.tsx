import React, { useCallback } from 'react';
import { View, TouchableOpacity, StyleSheet, ScrollView, Text } from 'react-native';
import {
  Flame, Zap, Heart, Star, Sun, Moon, Target, Trophy, Award, Crown,
  Dumbbell, Bike, BookOpen, Pencil, Code, Music, Palette, Camera,
  Coffee, Apple, Leaf, Droplets, Wind, Brain, Eye, Smile, HandMetal,
  Timer, Clock, Bell, Shield, Lock, Ban, CircleOff, ShieldOff, XCircle,
  Footprints, Dog, Cat, Fish, Wallet, PiggyBank, TrendingUp, BarChart3,
  Home, Briefcase, GraduationCap, Lightbulb,
} from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { TASK_ICONS } from '@/constants/colors';

const ICON_MAP: Record<string, React.ComponentType<{ size: number; color: string }>> = {
  Flame, Zap, Heart, Star, Sun, Moon, Target, Trophy, Award, Crown,
  Dumbbell, Bike, BookOpen, Pencil, Code, Music, Palette, Camera,
  Coffee, Apple, Leaf, Droplets, Wind, Brain, Eye, Smile, HandMetal,
  Timer, Clock, Bell, Shield, Lock, Ban, CircleOff, ShieldOff, XCircle,
  Footprints, Dog, Cat, Fish, Wallet, PiggyBank, TrendingUp, BarChart3,
  Home, Briefcase, GraduationCap, Lightbulb,
};

interface IconPickerProps {
  selected: string;
  onSelect: (icon: string) => void;
  accentColor?: string;
}

export function getIconComponent(name: string): React.ComponentType<{ size: number; color: string }> | null {
  return ICON_MAP[name] ?? null;
}

function IconPickerInner({ selected, onSelect, accentColor }: IconPickerProps) {
  const { colors } = useTheme();
  const tint = accentColor ?? colors.accent;

  const renderIcon = useCallback((iconName: string) => {
    const IconComp = ICON_MAP[iconName];
    if (!IconComp) return null;
    const isSelected = selected === iconName;

    return (
      <TouchableOpacity
        key={iconName}
        onPress={() => onSelect(iconName)}
        style={[
          styles.iconCell,
          {
            backgroundColor: isSelected ? tint + '20' : colors.surface,
            borderColor: isSelected ? tint : colors.border,
          },
        ]}
        testID={`icon-${iconName}`}
      >
        <IconComp size={20} color={isSelected ? tint : colors.textSecondary} />
      </TouchableOpacity>
    );
  }, [selected, onSelect, tint, colors]);

  return (
    <View style={styles.grid}>
      {TASK_ICONS.map(renderIcon)}
    </View>
  );
}

export const IconPicker = React.memo(IconPickerInner);

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconCell: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
