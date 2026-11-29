import React from 'react';
import Svg, { Circle, G, Path, Polyline, Rect } from 'react-native-svg';

export type QuickDropIconName =
  | 'home'
  | 'categories'
  | 'orders'
  | 'account'
  | 'search'
  | 'bolt'
  | 'heart'
  | 'star'
  | 'pin'
  | 'scooter'
  | 'store'
  | 'gift'
  | 'list'
  | 'milk'
  | 'wallet'
  | 'tag'
  | 'leaf'
  | 'bell'
  | 'flame'
  | 'snowflake'
  | 'chat'
  | 'receipt'
  | 'plug'
  | 'check'
  | 'close'
  | 'arrow-left'
  | 'arrow-right'
  | 'chevron-down'
  | 'chevron-right'
  | 'clock'
  | 'sort'
  | 'tree'
  | 'play'
  | 'protein'
  | 'bag'
  | 'shield'
  | 'lock'
  | 'mail'
  | 'phone'
  | 'sparkles'
  | 'google';

export interface QuickDropIconProps {
  name: QuickDropIconName;
  size?: number;
  color?: string;
  filled?: boolean;
  strokeWidth?: number;
}

/**
 * Studio-grade dual-tone vector icon set for QuickDrop UI chrome, tabs, badges, and telemetry.
 */
export function QuickDropIcon({
  name,
  size = 18,
  color = '#18181B',
  filled = false,
  strokeWidth = 2,
}: QuickDropIconProps) {
  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 10.5L12 3L21 10.5V19.2C21 20.2 20.2 21 19.2 21H4.8C3.8 21 3 20.2 3 19.2V10.5Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9.2 21V14.8C9.2 14.1 9.8 13.5 10.5 13.5H13.5C14.2 13.5 14.8 14.1 14.8 14.8V21"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.35 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 3L21 10.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'categories':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3.5"
            y="3.5"
            width="7.2"
            height="7.2"
            rx="2.2"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.2 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Rect
            x="13.3"
            y="3.5"
            width="7.2"
            height="7.2"
            rx="3.6"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.32 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Rect
            x="3.5"
            y="13.3"
            width="7.2"
            height="7.2"
            rx="2.2"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.2 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Rect
            x="13.3"
            y="13.3"
            width="7.2"
            height="7.2"
            rx="2.2"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.2 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
        </Svg>
      );

    case 'orders':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2.8L20.2 7.2V16.8L12 21.2L3.8 16.8V7.2L12 2.8Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M3.8 7.2L12 11.6L20.2 7.2M12 11.6V21.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M8.2 4.8L16.2 9.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'account':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="7.8"
            r="3.8"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.22 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M4.8 19.8C5.4 16 8.3 13.8 12 13.8C15.7 13.8 18.6 16 19.2 19.8"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'search':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="10.6"
            cy="10.6"
            r="6.6"
            fill={color}
            fillOpacity={0.08}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M8.2 8.2C9 7.4 10.2 7 11.4 7.2"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeOpacity={0.55}
          />
          <Path
            d="M15.6 15.6L20.5 20.5"
            stroke={color}
            strokeWidth={strokeWidth + 0.3}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'bolt':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M13.5 2.2L5.2 13.2H11.4L10.1 21.8L18.8 10.4H12.5L13.5 2.2Z"
            fill={filled ? color : 'none'}
            stroke={color}
            strokeWidth={filled ? 1.2 : strokeWidth}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'heart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 20.4C12 20.4 3.8 15.2 3.8 9.1C3.8 6.4 5.9 4.3 8.5 4.3C10 4.3 11.3 5 12 6.2C12.7 5 14 4.3 15.5 4.3C18.1 4.3 20.2 6.4 20.2 9.1C20.2 15.2 12 20.4 12 20.4Z"
            fill={filled ? color : 'none'}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'star':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2.8L14.8 8.5L21 9.4L16.5 13.8L17.6 20L12 17L6.4 20L7.5 13.8L3 9.4L9.2 8.5L12 2.8Z"
            fill={filled ? color : 'none'}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'pin':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 21.2C12 21.2 18.8 15 18.8 9.7C18.8 6 15.8 3.2 12 3.2C8.2 3.2 5.2 6 5.2 9.7C5.2 15 12 21.2 12 21.2Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.18 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Circle cx="12" cy="9.6" r="2.5" fill={color} />
        </Svg>
      );

    case 'scooter':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="6.2" cy="17.2" r="2.6" stroke={color} strokeWidth={strokeWidth} />
          <Circle cx="17.8" cy="17.2" r="2.6" stroke={color} strokeWidth={strokeWidth} />
          <Path
            d="M8.8 17.2H13.8L15.7 9.2H18.4"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M4.2 13.2H9.6L11.8 17.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect
            x="3.6"
            y="8"
            width="5.4"
            height="4.4"
            rx="1.2"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.25 : 0}
            stroke={color}
            strokeWidth={1.7}
          />
          <Path
            d="M14.6 6.2H17.6"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'store':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3.8 9L5.4 4.2H18.6L20.2 9C20.2 10.5 19 11.7 17.5 11.7C16.2 11.7 15 10.8 14.8 9.5C14.5 10.8 13.4 11.7 12 11.7C10.6 11.7 9.5 10.8 9.2 9.5C9 10.8 7.8 11.7 6.5 11.7C5 11.7 3.8 10.5 3.8 9Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.2 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M5.4 11.7V19.8H18.6V11.7"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M10 19.8V14.8H14V19.8"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.18 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'gift':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3.8"
            y="8.8"
            width="16.4"
            height="4"
            rx="1.2"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.2 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M5.4 12.8V19.4C5.4 20.1 6 20.6 6.6 20.6H17.4C18 20.6 18.6 20.1 18.6 19.4V12.8"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.1 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path d="M12 8.8V20.6" stroke={color} strokeWidth={strokeWidth} />
          <Path
            d="M12 8.8C9.7 8.8 7.6 7.4 7.6 5.6C7.6 4.4 8.5 3.6 9.7 3.8C11 4 11.8 6.2 12 8.8Z"
            stroke={color}
            strokeWidth={1.8}
          />
          <Path
            d="M12 8.8C14.3 8.8 16.4 7.4 16.4 5.6C16.4 4.4 15.5 3.6 14.3 3.8C13 4 12.2 6.2 12 8.8Z"
            stroke={color}
            strokeWidth={1.8}
          />
        </Svg>
      );

    case 'list':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="4.8"
            y="3.8"
            width="14.4"
            height="16.8"
            rx="2.6"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.14 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Circle cx="8.4" cy="9" r="1" fill={color} />
          <Circle cx="8.4" cy="12.8" r="1" fill={color} />
          <Circle cx="8.4" cy="16.6" r="1" fill={color} />
          <Path
            d="M11 9H15.6M11 12.8H15.6M11 16.6H14"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'milk':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9.4 3.4H14.6V5.8L16.8 9V19.4C16.8 20.1 16.2 20.6 15.6 20.6H8.4C7.8 20.6 7.2 20.1 7.2 19.4V9L9.4 5.8V3.4Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.14 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M7.2 12.6H16.8"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path d="M9.4 5.8H14.6" stroke={color} strokeWidth={1.6} />
        </Svg>
      );

    case 'wallet':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3.5"
            y="5.8"
            width="17"
            height="13.4"
            rx="2.6"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.14 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M14.5 10.5H20.5V14.5H14.5C13.4 14.5 12.5 13.6 12.5 12.5C12.5 11.4 13.4 10.5 14.5 10.5Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.2 : 0}
            stroke={color}
            strokeWidth={1.8}
          />
          <Circle cx="15.2" cy="12.5" r="1" fill={color} />
        </Svg>
      );

    case 'tag':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 12.2V5.6C4 4.7 4.7 4 5.6 4H12.2L20.2 12L12 20.2L4 12.2Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Circle cx="8.2" cy="8.2" r="1.4" fill={color} />
        </Svg>
      );

    case 'leaf':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M19.8 4.2C11.4 4.2 5.2 8.4 5.2 15.6C5.2 17.7 6.1 19.3 7.8 19.8C15 19.8 19.8 13.6 19.8 4.2Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.18 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M4.8 19.8C8 16.4 11.6 13 15.6 10"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'bell':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6.4 10C6.4 6.8 8.9 4.2 12 4.2C15.1 4.2 17.6 6.8 17.6 10V14.8L19.6 17.2H4.4L6.4 14.8V10Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M10.2 19.6C10.6 20.3 11.3 20.7 12 20.7C12.7 20.7 13.4 20.3 13.8 19.6"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'flame':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12.6 3C12.6 3 17.8 7 17.8 12.4C17.8 16.8 15 20.2 11.8 20.2C8.4 20.2 6.2 17.4 6.2 13.8C6.2 10.6 8.2 8.6 9.2 7.6C9.2 9.4 10.2 10.3 10.2 10.3C10.2 7.4 11.4 4.8 12.6 3Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.22 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M12 17.5C10.6 17.5 9.8 16.5 9.8 15C9.8 13.6 10.8 12.5 11.8 11.6C12.4 12.8 13.8 13.8 13.8 15.4C13.8 16.6 13 17.5 12 17.5Z"
            fill={color}
            fillOpacity={0.35}
          />
        </Svg>
      );

    case 'snowflake':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 2.8V21.2M4.1 7.4L19.9 16.6M19.9 7.4L4.1 16.6" />
            <Path d="M9.6 5.2L12 7.4L14.4 5.2M9.6 18.8L12 16.6L14.4 18.8" strokeWidth={1.6} />
          </G>
        </Svg>
      );

    case 'chat':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4.2 6.4C4.2 5.3 5.1 4.4 6.2 4.4H17.8C18.9 4.4 19.8 5.3 19.8 6.4V14.6C19.8 15.7 18.9 16.6 17.8 16.6H9.2L4.8 20.2V6.4Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.15 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Circle cx="8.8" cy="10.5" r="1.1" fill={color} />
          <Circle cx="12" cy="10.5" r="1.1" fill={color} />
          <Circle cx="15.2" cy="10.5" r="1.1" fill={color} />
        </Svg>
      );

    case 'receipt':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5.8 3.4H18.2V20.6L15.7 18.8L13.2 20.6L10.8 18.8L8.3 20.6L5.8 19V3.4Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.14 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M9 8.4H15M9 12H15M9 15.6H12.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'plug':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 3.8V7.8M15 3.8V7.8M7 7.8H17V11.6C17 14.4 14.8 16.6 12 16.6C9.2 16.6 7 14.4 7 11.6V7.8ZM12 16.6V20.6"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Polyline
            points="4.8 12.6 9.8 17.5 19.4 7"
            stroke={color}
            strokeWidth={strokeWidth + 0.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'close':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6.4 6.4L17.6 17.6M17.6 6.4L6.4 17.6"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'arrow-left':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M19.2 12H4.8M4.8 12L11 5.8M4.8 12L11 18.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'arrow-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4.8 12H19.2M19.2 12L13 5.8M19.2 12L13 18.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'chevron-down':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Polyline
            points="6 9 12 15 18 9"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'chevron-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Polyline
            points="9 6 15 12 9 18"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'clock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="12"
            r="8.2"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.14 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M12 7.4V12L15.2 13.8"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'sort':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7.5 18V6M7.5 6L4.5 9M7.5 6L10.5 9M16.5 6V18M16.5 18L13.5 15M16.5 18L19.5 15"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'tree':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="9"
            r="5.6"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.22 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M12 14.6V20.6M9.5 20.6H14.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'play':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7.5 5.2L18.8 12L7.5 18.8V5.2Z"
            fill={filled ? color : 'none'}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'protein':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="4.5" y="9" width="3" height="6" rx="1" stroke={color} strokeWidth={1.8} />
          <Rect x="16.5" y="9" width="3" height="6" rx="1" stroke={color} strokeWidth={1.8} />
          <Path
            d="M2.8 10.8V13.2M21.2 10.8V13.2M7.5 12H16.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'shield':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3L4.5 6.2V11.8C4.5 16.4 7.7 20.1 12 21.4C16.3 20.1 19.5 16.4 19.5 11.8V6.2L12 3Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Polyline
            points="9 12.2 11 14.2 15.2 9.8"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'lock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="5"
            y="10.5"
            width="14"
            height="10"
            rx="2.6"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M8.5 10.5V7.8C8.5 5.8 10.1 4.2 12 4.2C13.9 4.2 15.5 5.8 15.5 7.8V10.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Circle cx="12" cy="15.4" r="1.3" fill={color} />
        </Svg>
      );

    case 'mail':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3.5"
            y="5.5"
            width="17"
            height="13"
            rx="2.6"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.14 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Polyline
            points="4.5 7.2 12 12.8 19.5 7.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'phone':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="6.5"
            y="2.8"
            width="11"
            height="18.4"
            rx="2.5"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.15 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Circle cx="12" cy="17.8" r="1" fill={color} />
          <Path
            d="M10.2 5.6H13.8"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'sparkles':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3L13.7 8.3L19 10L13.7 11.7L12 17L10.3 11.7L5 10L10.3 8.3L12 3Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.22 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M18.5 15.5L19.2 17.5L21.2 18.2L19.2 18.9L18.5 20.9L17.8 18.9L15.8 18.2L17.8 17.5L18.5 15.5Z"
            fill={color}
          />
        </Svg>
      );

    case 'google':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20.4 12.2C20.4 11.5 20.3 10.9 20.2 10.3H12V13.9H16.7C16.5 15 15.8 15.9 14.8 16.5V18.8H17.8C19.5 17.2 20.4 14.9 20.4 12.2Z"
            fill="#4285F4"
          />
          <Path
            d="M12 20.8C14.4 20.8 16.4 20 17.8 18.8L14.8 16.5C14 17 13.1 17.4 12 17.4C9.7 17.4 7.8 15.9 7.1 13.8H4V16.2C5.5 19 8.5 20.8 12 20.8Z"
            fill="#34A853"
          />
          <Path
            d="M7.1 13.8C6.9 13.2 6.8 12.6 6.8 12C6.8 11.4 6.9 10.8 7.1 10.2V7.8H4C3.4 9.1 3 10.5 3 12C3 13.5 3.4 14.9 4 16.2L7.1 13.8Z"
            fill="#FBBC05"
          />
          <Path
            d="M12 6.6C13.3 6.6 14.5 7.1 15.4 7.9L18 5.3C16.4 3.9 14.4 3.2 12 3.2C8.5 3.2 5.5 5 4 7.8L7.1 10.2C7.8 8.1 9.7 6.6 12 6.6Z"
            fill="#EA4335"
          />
        </Svg>
      );

    case 'bag':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5.4 8.4H18.6L19.6 20.2H4.4L5.4 8.4Z"
            fill={filled ? color : 'none'}
            fillOpacity={filled ? 0.16 : 0}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M9 8.4V6.8C9 5.1 10.3 3.8 12 3.8C13.7 3.8 15 5.1 15 6.8V8.4"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );
  }
}
