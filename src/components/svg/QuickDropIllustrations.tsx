import React, { useId } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

function useSafeSvgId(prefix: string): string {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9]/g, '')}`;
}

interface BrandMarkProps {
  size?: number;
  variant?: 'white' | 'orange' | 'appIcon';
}

/**
 * QuickDrop signature shaded 3D isometric parcel + lightning bolt brand mark.
 */
export function QuickDropBrandMarkSvg({
  size = 28,
  variant = 'white',
}: BrandMarkProps) {
  const bgId = useSafeSvgId('qdBg');
  const boltId = useSafeSvgId('qdBolt');

  if (variant === 'appIcon') {
    return (
      <Svg width={size} height={size} viewBox="0 0 128 128" fill="none">
        <Defs>
          <LinearGradient
            id={bgId}
            x1="12"
            y1="8"
            x2="116"
            y2="122"
            gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#FF7A2F" />
            <Stop offset="50%" stopColor="#FE600D" />
            <Stop offset="100%" stopColor="#FC4C02" />
          </LinearGradient>
        </Defs>
        <Rect x="4" y="4" width="120" height="120" rx="28" fill={`url(#${bgId})`} />
        <Circle cx="102" cy="24" r="24" fill="#FFFFFF" fillOpacity={0.14} />
        <Circle cx="24" cy="106" r="18" fill="#FDE047" fillOpacity={0.18} />
        <Path d="M64 24L29 43.5L50.5 55.5L85.5 36L64 24Z" fill="#FFFFFF" />
        <Path d="M91.5 39.4L56.5 58.9L64 63.1L99 43.5L91.5 39.4Z" fill="#FFF7ED" />
        <Path
          d="M25.5 48.8V84.8C25.5 87.2 26.8 89.4 28.9 90.6L61 108.5V68.5L47.5 61V77L39.5 72.6V56.6L25.5 48.8Z"
          fill="#FFF1E8"
        />
        <Path
          d="M102.5 48.8L67 68.5V108.5L99.1 90.6C101.2 89.4 102.5 87.2 102.5 84.8V48.8Z"
          fill="#FFFFFF"
        />
        <Path
          d="M89.5 59.5L76.8 77.2H85L80 93L93 73.5H84.6L89.5 59.5Z"
          fill="#FC4C02"
        />
      </Svg>
    );
  }

  const topFace = variant === 'white' ? '#FFFFFF' : '#FF7A2F';
  const leftFace = variant === 'white' ? '#FFF1E8' : '#FC4C02';
  const rightFace = variant === 'white' ? '#FFFFFF' : '#D93D00';

  return (
    <Svg width={size} height={size} viewBox="0 0 128 128" fill="none">
      <Defs>
        <LinearGradient
          id={boltId}
          x1="80"
          y1="58"
          x2="96"
          y2="98"
          gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#FEF08A" />
          <Stop offset="100%" stopColor="#FACC15" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="64" cy="117" rx="34" ry="5" fill="#1C1917" fillOpacity={0.14} />
      <Path d="M64 16L22 39.5L47.5 53.8L89.5 30.3L64 16Z" fill={topFace} />
      <Path d="M96.5 34.2L54.5 57.7L64 63L106 39.5L96.5 34.2Z" fill={topFace} />
      <Path
        d="M18 45.5V88.5C18 91.2 19.4 93.7 21.8 95L60.5 116.5V69.2L44 60V79.5L34.5 74.2V54.7L18 45.5Z"
        fill={leftFace}
      />
      <Path
        d="M110 45.5L67.5 69.2V116.5L106.2 95C108.6 93.7 110 91.2 110 88.5V45.5Z"
        fill={rightFace}
      />
      <Path
        d="M93 58L78.5 79.2H88.6L83 97.5L97.5 73.5H87.8L93 58Z"
        fill={`url(#${boltId})`}
      />
    </Svg>
  );
}

/**
 * Rich multi-tone vector illustrations for all 12 QuickDrop categories.
 */
export function CategorySvgIcon({
  categoryId,
  size = 36,
}: {
  categoryId: string;
  size?: number;
}) {
  const gradA = useSafeSvgId('catA');
  const gradB = useSafeSvgId('catB');

  switch (categoryId) {
    case 'fruits-veg':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="12" y1="8" x2="36" y2="41" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#22C55E" />
              <Stop offset="100%" stopColor="#15803D" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="42" rx="13" ry="2.5" fill="#16A34A" fillOpacity={0.18} />
          <Path d="M24 8C16.5 8 11.5 16.5 11.5 27.5C11.5 35.8 17 40.8 24 40.8C31 40.8 36.5 35.8 36.5 27.5C36.5 16.5 31.5 8 24 8Z" fill={`url(#${gradA})`} />
          <Path d="M24 12.2C19 12.2 15.5 18.8 15.5 27.2C15.5 33.4 19.2 37.2 24 37.2C28.8 37.2 32.5 33.4 32.5 27.2C32.5 18.8 29 12.2 24 12.2Z" fill="#DCFCE7" />
          <Circle cx="24" cy="28" r="5.8" fill="#92400E" />
          <Circle cx="22.2" cy="26" r="1.8" fill="#F59E0B" fillOpacity={0.55} />
          <Circle cx="34" cy="34" r="6" fill="#EF4444" />
          <Path d="M34 27C35.8 25 38 25.5 38 27" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />
        </Svg>
      );

    case 'dairy-bread':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="12" y1="10" x2="30" y2="39" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FFFFFF" />
              <Stop offset="100%" stopColor="#EFF6FF" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="41.5" rx="14" ry="2.5" fill="#2563EB" fillOpacity={0.14} />
          <Path d="M13 15L17 9.5H26L30 15V39H13V15Z" fill={`url(#${gradA})`} stroke="#2563EB" strokeWidth="2" strokeLinejoin="round" />
          <Rect x="13" y="21" width="17" height="10" fill="#DBEAFE" />
          <Rect x="17" y="9.5" width="9" height="4.5" rx="1" fill="#3B82F6" />
          <Path d="M24 33C24 27.5 28 24 33 24C38 24 41.5 27.5 41.5 33C41.5 36.5 38.5 39 35 39H28.5C26 39 24 36.5 24 33Z" fill="#F59E0B" />
          <Path d="M29 25L28 38.5M34.5 24.5L35.5 38.5" stroke="#B45309" strokeWidth="1.6" strokeLinecap="round" />
        </Svg>
      );

    case 'munchies':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="12" y1="10" x2="36" y2="40" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FF7A2F" />
              <Stop offset="100%" stopColor="#DC2626" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="42" rx="13" ry="2.5" fill="#FC4C02" fillOpacity={0.18} />
          <Rect x="12" y="10" width="24" height="30" rx="6" fill={`url(#${gradA})`} />
          <Path d="M12 15.5H36" stroke="#FDE047" strokeWidth="3" />
          <Path d="M12 35H36" stroke="#FDE047" strokeWidth="2" />
          <Circle cx="24" cy="25.5" r="6.8" fill="#FDE047" />
          <Path d="M21 26L24 21L27 26H21Z" fill="#FC4C02" />
          <Path d="M16 12.5H24" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeOpacity={0.65} />
        </Svg>
      );

    case 'cold-drinks':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="16" y1="15" x2="32" y2="39" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#7DD3FC" />
              <Stop offset="100%" stopColor="#0284C7" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="41.5" rx="11" ry="2.4" fill="#0284C7" fillOpacity={0.16} />
          <Path d="M15.5 15.5H32.5L29.5 39.5H18.5L15.5 15.5Z" fill={`url(#${gradA})`} stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
          <Rect x="14" y="12.5" width="20" height="4" rx="2" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
          <Path d="M24 12.5L28.5 6H34" stroke="#FC4C02" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <Rect x="19" y="19" width="5" height="5" rx="1" fill="#FFFFFF" fillOpacity={0.65} />
          <Circle cx="27" cy="29" r="2.2" fill="#FFFFFF" fillOpacity={0.75} />
        </Svg>
      );

    case 'instant-food':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="10" y1="22" x2="38" y2="39" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FC4C02" />
              <Stop offset="100%" stopColor="#B91C1C" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="41.5" rx="13" ry="2.4" fill="#B91C1C" fillOpacity={0.18} />
          <Path d="M10 23H38C38 32 31.8 38.5 24 38.5C16.2 38.5 10 32 10 23Z" fill={`url(#${gradA})`} />
          <Path d="M12.5 23C12.5 18.5 16 17 19 19C22 21 25 17 28 19C31 21 34.5 18.5 35.5 23" stroke="#FDE047" strokeWidth="3.2" strokeLinecap="round" />
          <Path d="M18 10.5L21 20M25.5 9.5L26.5 20" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
          <Path d="M15 29H33" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity={0.4} />
        </Svg>
      );

    case 'tea-coffee':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="12" y1="18" x2="31" y2="38" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#92400E" />
              <Stop offset="100%" stopColor="#451A03" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="22" cy="41.5" rx="13" ry="2.4" fill="#78350F" fillOpacity={0.18} />
          <Path d="M12 18H31V28C31 33 27 37 21.5 37C16 37 12 33 12 28V18Z" fill={`url(#${gradA})`} />
          <Path d="M31 20.5H34.5C36.7 20.5 38.5 22.3 38.5 24.5C38.5 26.7 36.7 28.5 34.5 28.5H31" stroke="#78350F" strokeWidth="2.8" />
          <Path d="M17 13.5C17 11 19 10.5 19 8M23 13.5C23 11 25 10.5 25 8" stroke="#A855F7" strokeWidth="2.2" strokeLinecap="round" />
          <Rect x="9.5" y="37.2" width="24" height="3.2" rx="1.6" fill="#D97706" />
          <Rect x="15" y="21" width="13" height="3" rx="1.5" fill="#FEF3C7" fillOpacity={0.4} />
        </Svg>
      );

    case 'bakery-biscuits':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="10" y1="15" x2="38" y2="35" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FBBF24" />
              <Stop offset="100%" stopColor="#D97706" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="39.5" rx="15" ry="2.5" fill="#B45309" fillOpacity={0.18} />
          <Path d="M10 29C10 20.5 16.2 14.5 24 14.5C31.8 14.5 38 20.5 38 29C38 32 35.5 34.5 32.5 34.5H15.5C12.5 34.5 10 32 10 29Z" fill={`url(#${gradA})`} />
          <Path d="M18 16.5L16 34M24 14.5V34.5M30 16.5L32 34" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          <Circle cx="34" cy="33" r="6" fill="#78350F" />
          <Circle cx="32.5" cy="31.5" r="1" fill="#FDE047" />
          <Circle cx="35.5" cy="34.5" r="1" fill="#FDE047" />
        </Svg>
      );

    case 'breakfast-cereals':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="14" y1="14" x2="34" y2="40" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#F59E0B" />
              <Stop offset="100%" stopColor="#B45309" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="41.5" rx="12" ry="2.4" fill="#B45309" fillOpacity={0.18} />
          <Rect x="14" y="14.5" width="20" height="25" rx="5.5" fill={`url(#${gradA})`} />
          <Rect x="16" y="9.5" width="16" height="6" rx="2" fill="#78350F" />
          <Rect x="14" y="21" width="20" height="12" fill="#FEF3C7" />
          <Ellipse cx="24" cy="27" rx="4.5" ry="3.2" fill="#D97706" />
        </Svg>
      );

    case 'pharma-wellness':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="10" y1="14" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#38BDF8" />
              <Stop offset="100%" stopColor="#0369A1" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="40.5" rx="13" ry="2.4" fill="#0284C7" fillOpacity={0.16} />
          <Rect x="10" y="14" width="28" height="23" rx="6" fill={`url(#${gradA})`} />
          <Path d="M19 14V10.8C19 9.8 19.8 9 20.8 9H27.2C28.2 9 29 9.8 29 10.8V14" stroke="#0369A1" strokeWidth="2.4" />
          <Rect x="22" y="19.5" width="4" height="12" rx="1.5" fill="#FFFFFF" />
          <Rect x="18" y="23.5" width="12" height="4" rx="1.5" fill="#FFFFFF" />
        </Svg>
      );

    case 'baby-pet':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="14" y1="12" x2="34" y2="38" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#F472B6" />
              <Stop offset="100%" stopColor="#DB2777" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="40.5" rx="12" ry="2.4" fill="#DB2777" fillOpacity={0.15} />
          <Circle cx="15" cy="18.5" r="3.6" fill={`url(#${gradA})`} />
          <Circle cx="24" cy="14" r="3.8" fill={`url(#${gradA})`} />
          <Circle cx="33" cy="18.5" r="3.6" fill={`url(#${gradA})`} />
          <Path d="M14.5 30.5C14.5 24.5 18.8 21 24 21C29.2 21 33.5 24.5 33.5 30.5C33.5 34.5 30.2 37 26.5 37H21.5C17.8 37 14.5 34.5 14.5 30.5Z" fill={`url(#${gradA})`} />
          <Circle cx="24" cy="29.5" r="3" fill="#FCE7F3" />
        </Svg>
      );

    case 'electronics-stationery':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradA} x1="15" y1="12" x2="33" y2="38" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#6366F1" />
              <Stop offset="100%" stopColor="#3730A3" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="40.5" rx="12" ry="2.4" fill="#4F46E5" fillOpacity={0.16} />
          <Rect x="15" y="12" width="18" height="26" rx="4.5" fill={`url(#${gradA})`} />
          <Rect x="19" y="8" width="10" height="4" rx="1.2" fill="#A5B4FC" />
          <Path d="M25.5 17.5L20 25.5H24.5L22.8 32L28 24H23.6L25.5 17.5Z" fill="#FDE047" />
        </Svg>
      );

    case 'home-care':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Defs>
            <LinearGradient id={gradB} x1="16" y1="16" x2="32" y2="40" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#2DD4BF" />
              <Stop offset="100%" stopColor="#0F766E" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="24" cy="41.5" rx="11" ry="2.4" fill="#0F766E" fillOpacity={0.16} />
          <Rect x="15" y="17.5" width="18" height="22" rx="5" fill={`url(#${gradB})`} />
          <Rect x="20" y="12.5" width="8" height="5" rx="1.5" fill="#115E59" />
          <Path d="M24 12.5V8.5H31" stroke="#115E59" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx="24" cy="28" r="4.5" fill="#CCFBF1" />
          <Circle cx="36" cy="16" r="2.5" fill="#99F6E4" />
        </Svg>
      );
  }
}

/**
 * Custom studio vector badges for Explore QuickDrop Stores cards.
 */
export function StoreSvgIcon({
  storeId,
  size = 30,
}: {
  storeId: string;
  size?: number;
}) {
  switch (storeId) {
    case 'store-fresh':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle cx="18" cy="18" r="16" fill="#DCFCE7" />
          <Path d="M26 10C17 10 11 14.5 11 22.5C11 24.5 12 26 14 26.5C21.5 26.5 26 20 26 10Z" fill="#16A34A" />
          <Path d="M10.5 26.5L21 15.5" stroke="#DCFCE7" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );
    case 'store-cafe':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle cx="18" cy="18" r="16" fill="#FFEDD5" />
          <Path d="M10 22C10 16.5 13.8 13 18 13C22.2 13 26 16.5 26 22C26 24.5 24 26 21.5 26H14.5C12 26 10 24.5 10 22Z" fill="#D97706" />
          <Path d="M15 14L14 25.5M21 14L22 25.5" stroke="#92400E" strokeWidth="1.6" />
        </Svg>
      );
    case 'store-chilled':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle cx="18" cy="18" r="16" fill="#DBEAFE" />
          <Path d="M18 8V28M9.3 13L26.7 23M26.7 13L9.3 23" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
          <Circle cx="18" cy="18" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
        </Svg>
      );
    case 'store-protein':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle cx="18" cy="18" r="16" fill="#FEF3C7" />
          <Rect x="11" y="11" width="14" height="16" rx="4" fill="#D97706" />
          <Rect x="13" y="8" width="10" height="4" rx="1.5" fill="#92400E" />
          <Circle cx="18" cy="19" r="3.5" fill="#FEF3C7" />
        </Svg>
      );
    case 'store-tech':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle cx="18" cy="18" r="16" fill="#E0E7FF" />
          <Path d="M19.5 8L12.5 19H17.5L16 28L23.5 16.5H18.5L19.5 8Z" fill="#4F46E5" />
        </Svg>
      );
    case 'store-midnight':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle cx="18" cy="18" r="16" fill="#EDE9FE" />
          <Path
            d="M22.5 10.5C17.5 11.2 14 15.2 14.5 20.2C14.9 23.8 17.8 26.5 21.5 26.8C16.2 27.6 11 23.8 10.5 18.4C10 13.1 14.2 8.5 19.6 8.5C20.7 8.5 21.7 8.8 22.5 10.5Z"
            fill="#6D28D9"
          />
          <Circle cx="24" cy="14" r="2" fill="#FDE047" />
        </Svg>
      );
  }
}

/**
 * Custom vector artwork for 1-Tap Combo Bundles.
 */
export function ComboSvgIcon({
  comboId,
  size = 34,
}: {
  comboId: string;
  size?: number;
}) {
  switch (comboId) {
    case 'combo-breakfast':
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
          <Rect x="6" y="10" width="12" height="22" rx="3" fill="#FFFFFF" stroke="#FC4C02" strokeWidth="2" />
          <Rect x="6" y="16" width="12" height="7" fill="#FFF1E8" />
          <Path d="M20 26C20 20.5 23.8 17 28 17C32.2 17 36 20.5 36 26C36 28.5 34 30.5 31.5 30.5H24.5C22 30.5 20 28.5 20 26Z" fill="#F59E0B" />
        </Svg>
      );
    case 'combo-movie':
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
          <Path d="M9 16H25L23 33H11L9 16Z" fill="#FC4C02" />
          <Path d="M13 16V33M19 16V33" stroke="#FDE047" strokeWidth="2.2" />
          <Circle cx="13" cy="13" r="3.5" fill="#FEF3C7" />
          <Circle cx="18" cy="11.5" r="3.5" fill="#FDE047" />
          <Circle cx="22" cy="13.5" r="3" fill="#FEF3C7" />
          <Rect x="26" y="18" width="9" height="15" rx="2" fill="#1C1917" />
          <Rect x="26" y="21" width="9" height="3" fill="#DC2626" />
        </Svg>
      );
    case 'combo-protein':
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
          <Rect x="6" y="12" width="14" height="20" rx="4" fill="#D97706" />
          <Rect x="8" y="8" width="10" height="4" rx="1.5" fill="#92400E" />
          <Circle cx="13" cy="22" r="4" fill="#FEF3C7" />
          <Rect x="22" y="10" width="12" height="22" rx="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <Rect x="22" y="16" width="12" height="7" fill="#DBEAFE" />
        </Svg>
      );
    case 'combo-wellness':
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
          <Rect x="6" y="12" width="16" height="20" rx="4" fill="#0284C7" />
          <Rect x="12.5" y="17" width="3" height="10" rx="1" fill="#FFFFFF" />
          <Rect x="9" y="20.5" width="10" height="3" rx="1" fill="#FFFFFF" />
          <Rect x="25" y="14" width="9" height="18" rx="4" fill="#FB923C" />
          <Circle cx="29.5" cy="23" r="3" fill="#FDE047" />
        </Svg>
      );
    case 'combo-midnight':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
          <Path d="M7 21H27C27 27.5 22.5 32 17 32C11.5 32 7 27.5 7 21Z" fill="#EF4444" />
          <Path d="M9 21C11 18 14 18 16 20C18 22 21 18 25 21" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
          <Rect x="26" y="13" width="9" height="18" rx="2.5" fill="#78350F" />
          <Rect x="26" y="18" width="9" height="5" fill="#D97706" />
        </Svg>
      );
  }
}

/**
 * Rich multi-layered SVG hero artwork for HomeScreen Promo Carousel cards.
 */
export function PromoBannerSvg({
  bannerId,
  size = 76,
}: {
  bannerId: string;
  size?: number;
}) {
  const gradId = useSafeSvgId('bannerGrad');

  switch (bannerId) {
    case 'banner-morning':
      return (
        <Svg width={size} height={size} viewBox="0 0 96 96" fill="none">
          <Defs>
            <LinearGradient id={gradId} x1="42" y1="44" x2="82" y2="74" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FBBF24" />
              <Stop offset="100%" stopColor="#D97706" />
            </LinearGradient>
          </Defs>
          <Circle cx="48" cy="48" r="42" fill="#FFFFFF" fillOpacity={0.09} />
          <Circle cx="76" cy="22" r="5" fill="#FDE047" fillOpacity={0.85} />
          <Rect x="18" y="24" width="25" height="48" rx="5" fill="#FFFFFF" />
          <Rect x="18" y="38" width="25" height="14" fill="#FDE047" />
          <Rect x="24" y="17" width="13" height="7" rx="2" fill="#FE600D" />
          <Path
            d="M41 64C41 52 50 44 61 44C72 44 82 52 82 64C82 69 78 73 73 73H50C45 73 41 69 41 64Z"
            fill={`url(#${gradId})`}
          />
          <Path d="M53 46L50 72M61 44V73M69 46L72 72" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
        </Svg>
      );

    case 'banner-farm':
      return (
        <Svg width={size} height={size} viewBox="0 0 96 96" fill="none">
          <Defs>
            <LinearGradient id={gradId} x1="26" y1="18" x2="66" y2="72" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#4ADE80" />
              <Stop offset="100%" stopColor="#15803D" />
            </LinearGradient>
          </Defs>
          <Circle cx="48" cy="48" r="42" fill="#FFFFFF" fillOpacity={0.1} />
          <Path
            d="M46 18C34 18 26 30 26 48C26 62 34 72 46 72C58 72 66 62 66 48C66 30 58 18 46 18Z"
            fill={`url(#${gradId})`}
          />
          <Path
            d="M46 25C38 25 32 34 32 48C32 58 38 66 46 66C54 66 60 58 60 48C60 34 54 25 46 25Z"
            fill="#DCFCE7"
          />
          <Circle cx="46" cy="49" r="9.5" fill="#92400E" />
          <Path d="M78 30C66 30 58 37 58 49C58 53 60 56 63 57C74 57 81 47 78 30Z" fill="#FDE047" />
        </Svg>
      );

    case 'banner-wellness':
      return (
        <Svg width={size} height={size} viewBox="0 0 96 96" fill="none">
          <Defs>
            <LinearGradient id={gradId} x1="18" y1="28" x2="54" y2="70" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#7DD3FC" />
              <Stop offset="100%" stopColor="#0284C7" />
            </LinearGradient>
          </Defs>
          <Circle cx="48" cy="48" r="42" fill="#FFFFFF" fillOpacity={0.1} />
          <Rect x="18" y="28" width="36" height="42" rx="8" fill={`url(#${gradId})`} />
          <Rect x="33" y="39" width="6" height="20" rx="2" fill="#FFFFFF" />
          <Rect x="26" y="46" width="20" height="6" rx="2" fill="#FFFFFF" />
          <Rect x="54" y="24" width="22" height="46" rx="10" fill="#FDE047" />
          <Circle cx="65" cy="46" r="6" fill="#FE600D" />
        </Svg>
      );

    case 'banner-party':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 96 96" fill="none">
          <Defs>
            <LinearGradient id={gradId} x1="46" y1="34" x2="76" y2="72" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FF7A2F" />
              <Stop offset="100%" stopColor="#FC4C02" />
            </LinearGradient>
          </Defs>
          <Circle cx="48" cy="48" r="42" fill="#FFFFFF" fillOpacity={0.1} />
          <Rect x="22" y="24" width="26" height="48" rx="6" fill="#38BDF8" />
          <Rect x="22" y="37" width="26" height="14" fill="#0284C7" />
          <Path d="M36 24L42 13H50" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <Rect x="46" y="34" width="30" height="38" rx="6" fill={`url(#${gradId})`} />
          <Circle cx="61" cy="53" r="8" fill="#FDE047" />
          <Path d="M62 47L58 54H62L60.5 59L65 52H61L62 47Z" fill="#422006" />
        </Svg>
      );
  }
}

/**
 * Custom empty-state vector illustrations with soft layered backdrops.
 */
export function EmptyStateSvg({
  kind,
  size = 104,
}: {
  kind: 'orders' | 'search' | 'basket' | 'daily';
  size?: number;
}) {
  const gradId = useSafeSvgId('emptyGrad');

  if (kind === 'orders') {
    return (
      <Svg width={size} height={size} viewBox="0 0 140 140" fill="none">
        <Defs>
          <LinearGradient id={gradId} x1="40" y1="44" x2="100" y2="108" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#FFF5EE" />
          </LinearGradient>
        </Defs>
        <Circle cx="70" cy="70" r="54" fill="#FFF5EE" />
        <Circle cx="70" cy="70" r="42" fill="#FFF1E8" />
        <Path
          d="M40 58L70 44L100 58V94L70 108L40 94V58Z"
          fill={`url(#${gradId})`}
          stroke="#FC4C02"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <Path d="M70 72V108" stroke="#FC4C02" strokeWidth="3" />
        <Path d="M40 58L70 72L100 58" stroke="#FC4C02" strokeWidth="3" strokeLinejoin="round" />
        <Path d="M40 58L28 48L58 34L70 44" fill="#FCD5BC" stroke="#FC4C02" strokeWidth="2.5" strokeLinejoin="round" />
        <Path d="M100 58L112 48L82 34L70 44" fill="#FCD5BC" stroke="#FC4C02" strokeWidth="2.5" strokeLinejoin="round" />
        <Circle cx="104" cy="36" r="13" fill="#FDE047" />
        <Path d="M105.5 28.5L99 37H104L102.5 43.5L109 35H104L105.5 28.5Z" fill="#422006" />
      </Svg>
    );
  }

  if (kind === 'search') {
    return (
      <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <Circle cx="60" cy="60" r="46" fill="#FFF5EE" />
        <Circle cx="54" cy="54" r="22" fill="#FFFFFF" stroke="#FC4C02" strokeWidth="4" />
        <Path d="M70 70L88 88" stroke="#FC4C02" strokeWidth="6" strokeLinecap="round" />
        <Path d="M47 48L61 60M61 48L47 60" stroke="#FCD5BC" strokeWidth="3.5" strokeLinecap="round" />
      </Svg>
    );
  }

  if (kind === 'daily') {
    return (
      <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <Circle cx="60" cy="60" r="46" fill="#FFF5EE" />
        <Path
          d="M46 28H74V38L80 48V90C80 92.2 78.2 94 76 94H44C41.8 94 40 92.2 40 90V48L46 38V28Z"
          fill="#FFFFFF"
          stroke="#FC4C02"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <Rect x="40" y="58" width="40" height="18" fill="#FFF1E8" />
        <Circle cx="84" cy="36" r="11" fill="#FDE047" />
        <Path d="M84 31V36L87.5 38" stroke="#422006" strokeWidth="2.4" strokeLinecap="round" />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx="60" cy="60" r="46" fill="#FFF5EE" />
      <Path
        d="M32 52H88L81 88H39L32 52Z"
        fill="#FFFFFF"
        stroke="#FC4C02"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <Path d="M44 52L54 32M76 52L66 32" stroke="#FC4C02" strokeWidth="3.5" strokeLinecap="round" />
      <Path d="M48 64V78M60 64V78M72 64V78" stroke="#FCD5BC" strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Shaded Mystery Reward Box illustration for RewardsModal & Daily Drop banner.
 */
export function MysteryBoxSvg({
  state = 'sealed',
  size = 56,
}: {
  state?: 'sealed' | 'winner' | 'opened';
  size?: number;
}) {
  const gradId = useSafeSvgId('boxGrad');
  const boxTop = state === 'opened' ? '#A19C96' : '#FF7A2F';
  const boxBottom = state === 'opened' ? '#78716C' : '#FC4C02';
  const lidFill = state === 'opened' ? '#DCD9D3' : '#FE600D';

  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" fill="none">
      <Defs>
        <LinearGradient id={gradId} x1="22" y1="40" x2="74" y2="76" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor={boxTop} />
          <Stop offset="100%" stopColor={boxBottom} />
        </LinearGradient>
      </Defs>
      <Circle cx="48" cy="48" r="40" fill={state === 'winner' ? '#DCFCE7' : '#FFF5EE'} />
      <Rect x="22" y="40" width="52" height="36" rx="7" fill={`url(#${gradId})`} />
      <Rect x="18" y={state === 'sealed' ? 32 : 26} width="60" height="13" rx="4.5" fill={lidFill} />
      <Rect x="43" y={state === 'sealed' ? 32 : 40} width="10" height={state === 'sealed' ? 44 : 36} fill="#FDE047" />
      {state === 'winner' ? (
        <G>
          <Path d="M22 18L24.5 23L29.5 25.5L24.5 28L22 33L19.5 28L14.5 25.5L19.5 23L22 18Z" fill="#FDE047" />
          <Path d="M74 16L76 20L80 22L76 24L74 28L72 24L68 22L72 20L74 16Z" fill="#16A34A" />
        </G>
      ) : (
        <G>
          <Path d="M48 32C40 32 34 27 34 21.5C34 17.5 37.5 16 40.5 17.5C44.5 19.5 46.8 26.5 48 32Z" fill="#FDE047" />
          <Path d="M48 32C56 32 62 27 62 21.5C62 17.5 58.5 16 55.5 17.5C51.5 19.5 49.2 26.5 48 32Z" fill="#FDE047" />
        </G>
      )}
    </Svg>
  );
}

/**
 * Rich neighbourhood map vector canvas for LiveDeliveryMap.
 */
export function LiveMapBackdropSvg({
  width,
  height,
  isDark = false,
}: {
  width: number;
  height: number;
  isDark?: boolean;
}) {
  const ground = isDark ? '#1A1816' : '#F3EFE9';
  const block = isDark ? '#26221F' : '#EAE5DD';
  const road = isDark ? '#332E2A' : '#FFFFFF';
  const dash = isDark ? '#4B443E' : '#E6E2DC';
  const parkFill = isDark ? '#142E1D' : '#DCFCE7';
  const parkStroke = isDark ? '#1E462B' : '#BBF7D0';
  const pond = isDark ? '#16354D' : '#BAE6FD';
  const pondInner = isDark ? '#1E4968' : '#E0F2FE';
  const treeDark = isDark ? '#16A34A' : '#15803D';

  return (
    <Svg width={width} height={height} viewBox="0 0 360 192" fill="none" preserveAspectRatio="none">
      <Rect x="0" y="0" width="360" height="192" fill={ground} />
      {/* City Blocks */}
      <Rect x="14" y="14" width="70" height="34" rx="7" fill={block} />
      <Rect x="114" y="14" width="124" height="34" rx="7" fill={block} />
      <Rect x="272" y="14" width="74" height="34" rx="7" fill={block} />
      <Rect x="14" y="146" width="74" height="34" rx="7" fill={block} />
      <Rect x="116" y="146" width="122" height="34" rx="7" fill={block} />
      <Rect x="272" y="146" width="74" height="34" rx="7" fill={block} />
      {/* Diagonal Street */}
      <Path d="M0 158L360 44" stroke={road} strokeWidth="8" strokeOpacity={0.55} />
      {/* Main Road Grid */}
      <Rect x="0" y="56" width="360" height="13" fill={road} fillOpacity={0.92} />
      <Rect x="0" y="124" width="360" height="14" fill={road} fillOpacity={0.94} />
      <Rect x="94" y="0" width="12" height="192" fill={road} fillOpacity={0.86} />
      <Rect x="252" y="0" width="12" height="192" fill={road} fillOpacity={0.86} />
      {/* Subtle Lane Dashes */}
      <Path d="M12 62.5H348" stroke={dash} strokeWidth="1" strokeDasharray="8 8" />
      <Path d="M12 131H348" stroke={dash} strokeWidth="1" strokeDasharray="8 8" />
      {/* Neighbourhood Park & Pond */}
      <Rect x="128" y="74" width="100" height="42" rx="11" fill={parkFill} stroke={parkStroke} strokeWidth="1.5" />
      <Ellipse cx="198" cy="97" rx="19" ry="10" fill={pond} />
      <Ellipse cx="194" cy="95" rx="8" ry="3.5" fill={pondInner} />
      <Circle cx="148" cy="90" r="7.5" fill="#22C55E" />
      <Circle cx="161" cy="96" r="5.5" fill={treeDark} />
    </Svg>
  );
}
