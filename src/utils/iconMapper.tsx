import React from 'react';
import {
  Lock,
  DoorClosed,
  Smartphone,
  Car,
  UserX,
  VolumeX,
  Bath,
  FlipHorizontal,
  Tv,
  Wind,
  Wine,
  Lightbulb,
  Speaker,
  Sparkles,
  Heart,
  Crown,
  Home,
  Zap,
  Clock,
  Moon,
  Sun,
  LucideIcon,
} from 'lucide-react-native';

/**
 * Icon name types for type safety
 */
export type IconName =
  // Privacy icons
  | 'door-closed'
  | 'smartphone'
  | 'car'
  | 'user-x'
  | 'volume-x'
  | 'lock'
  // Amenity icons
  | 'bath'
  | 'flip-horizontal'
  | 'tv'
  | 'wind'
  | 'wine'
  | 'lightbulb'
  | 'speaker'
  // Theme icons
  | 'heart'
  | 'crown'
  | 'sparkles'
  | 'home'
  | 'zap'
  // Availability icons
  | 'clock'
  | 'moon'
  | 'sun';

/**
 * Icon mapping configuration
 */
const ICON_MAP: Record<IconName, LucideIcon> = {
  // Privacy icons
  'door-closed': DoorClosed,
  'smartphone': Smartphone,
  'car': Car,
  'user-x': UserX,
  'volume-x': VolumeX,
  'lock': Lock,

  // Amenity icons
  'bath': Bath,
  'flip-horizontal': FlipHorizontal,
  'tv': Tv,
  'wind': Wind,
  'wine': Wine,
  'lightbulb': Lightbulb,
  'speaker': Speaker,

  // Theme icons
  'heart': Heart,
  'crown': Crown,
  'sparkles': Sparkles,
  'home': Home,
  'zap': Zap,

  // Availability icons
  'clock': Clock,
  'moon': Moon,
  'sun': Sun,
};

/**
 * Icon props interface
 */
export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/**
 * Get an icon component by name with optional props
 * @param iconName - The name of the icon to get
 * @param props - Optional props for the icon component
 * @returns The icon component or a default icon if not found
 */
export function getIcon(iconName: IconName | string, props: IconProps = {}): React.ReactElement {
  const { size = 20, color = '#737373', strokeWidth = 2 } = props;

  // Cast to IconName for type safety, but handle unknown icons gracefully
  const safeIconName = (iconName in ICON_MAP ? iconName : 'lock') as IconName;
  const IconComponent = ICON_MAP[safeIconName] || Lock;

  return <IconComponent size={size} color={color} strokeWidth={strokeWidth} />;
}

/**
 * Get icon component class (for advanced usage)
 * @param iconName - The name of the icon to get
 * @returns The icon component class or a default icon if not found
 */
export function getIconComponent(iconName: IconName | string): LucideIcon {
  const safeIconName = (iconName in ICON_MAP ? iconName : 'lock') as IconName;
  return ICON_MAP[safeIconName] || Lock;
}
