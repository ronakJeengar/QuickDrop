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

interface ProductSvgArtProps {
  productId: string;
  categoryId?: string;
  size?: number;
}

/**
 * Studio-grade custom SVG product illustrations with gradient shading, shadows, and specular highlights.
 */
export function ProductSvgArt({
  productId,
  categoryId,
  size = 56,
}: ProductSvgArtProps) {
  const rawId = useId();
  const gid = `p-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  switch (productId) {
    case 'prod-amul-milk':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="20" y1="10" x2="44" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FFFFFF" />
              <Stop offset="100%" stopColor="#EFF6FF" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#2563EB" fillOpacity={0.14} />
          <Path d="M19 19L24.5 10H39.5L45 19V52H19V19Z" fill={`url(#${gid})`} stroke="#2563EB" strokeWidth="2.2" strokeLinejoin="round" />
          <Rect x="19" y="27" width="26" height="15" fill="#DBEAFE" />
          <Rect x="24.5" y="10" width="15" height="6" rx="1.5" fill="#2563EB" />
          <Circle cx="32" cy="34.5" r="4.5" fill="#2563EB" />
          <Circle cx="30.5" cy="33" r="1.4" fill="#93C5FD" />
        </Svg>
      );

    case 'prod-farm-eggs':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="32" y1="16" x2="32" y2="38" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FEF3C7" />
              <Stop offset="100%" stopColor="#F59E0B" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="52" rx="20" ry="3" fill="#78350F" fillOpacity={0.14} />
          <Rect x="10" y="34" width="44" height="15" rx="5" fill="#D6D3D1" stroke="#A8A29E" strokeWidth="1.5" />
          <Ellipse cx="21" cy="29" rx="7" ry="10" fill={`url(#${gid})`} stroke="#D97706" strokeWidth="1.6" />
          <Ellipse cx="32" cy="26.5" rx="7" ry="10.5" fill={`url(#${gid})`} stroke="#D97706" strokeWidth="1.6" />
          <Ellipse cx="43" cy="29" rx="7" ry="10" fill={`url(#${gid})`} stroke="#D97706" strokeWidth="1.6" />
          <Ellipse cx="29.5" cy="22" rx="1.6" ry="3" fill="#FFFFFF" fillOpacity={0.65} />
        </Svg>
      );

    case 'prod-sourdough':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="12" y1="18" x2="52" y2="47" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FBBF24" />
              <Stop offset="100%" stopColor="#B45309" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="50" rx="20" ry="3" fill="#92400E" fillOpacity={0.16} />
          <Path d="M11 38C11 24.5 20.5 17 32 17C43.5 17 53 24.5 53 38C53 43.5 49 47 43.5 47H20.5C15 47 11 43.5 11 38Z" fill={`url(#${gid})`} />
          <Path d="M22 25L27 33M32 23L37 31M41 26L45 33" stroke="#FEF3C7" strokeWidth="2.6" strokeLinecap="round" />
        </Svg>
      );

    case 'prod-amul-butter':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="12" y1="21" x2="52" y2="45" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FEF08A" />
              <Stop offset="100%" stopColor="#FACC15" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="49" rx="19" ry="3" fill="#CA8A04" fillOpacity={0.18} />
          <Rect x="11" y="21" width="42" height="24" rx="5" fill={`url(#${gid})`} stroke="#CA8A04" strokeWidth="1.8" />
          <Rect x="16" y="27" width="32" height="11" rx="2.5" fill="#DC2626" />
          <Rect x="22" y="30.5" width="20" height="4" rx="2" fill="#FFFFFF" />
        </Svg>
      );

    case 'prod-paneer':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="17" ry="3" fill="#16A34A" fillOpacity={0.14} />
          <Path d="M13 26L32 17L51 26V43L32 51L13 43V26Z" fill="#FFFFFF" stroke="#DCD9D3" strokeWidth="2" strokeLinejoin="round" />
          <Path d="M13 26L32 35L51 26" stroke="#EAE7E2" strokeWidth="2" />
          <Path d="M32 35V51" stroke="#EAE7E2" strokeWidth="2" />
          <Path d="M16 25L32 18L48 25L32 32L16 25Z" fill="#F8F7F5" />
        </Svg>
      );

    case 'prod-banana':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="15" y1="16" x2="48" y2="49" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FEF08A" />
              <Stop offset="100%" stopColor="#EAB308" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="52" rx="16" ry="3" fill="#CA8A04" fillOpacity={0.16} />
          <Path d="M14 41C23.5 44.5 40 36 46 17C48.5 22 49.5 34 41 43C32.5 51 19 49.5 14 41Z" fill={`url(#${gid})`} stroke="#CA8A04" strokeWidth="1.8" strokeLinejoin="round" />
          <Path d="M19 36C27 38 39 31 44 17" stroke="#FEF9C3" strokeWidth="2.5" strokeLinecap="round" />
          <Rect x="44" y="12" width="4.5" height="6" rx="1.5" fill="#78350F" />
        </Svg>
      );

    case 'prod-tomato':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="20" y1="20" x2="44" y2="50" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#F87171" />
              <Stop offset="100%" stopColor="#DC2626" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="53" rx="15" ry="3" fill="#DC2626" fillOpacity={0.16} />
          <Circle cx="32" cy="35" r="16.5" fill={`url(#${gid})`} />
          <Ellipse cx="25.5" cy="28.5" rx="4" ry="2.5" fill="#FECACA" fillOpacity={0.65} />
          <Path d="M32 19C29 13.5 23 14.5 21.5 18C25.5 19 29 20 32 19ZM32 19C35 13.5 41 14.5 42.5 18C38.5 19 35 20 32 19Z" fill="#16A34A" />
          <Path d="M32 12.5V20" stroke="#15803D" strokeWidth="2.6" strokeLinecap="round" />
        </Svg>
      );

    case 'prod-avocado':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="17" y1="11" x2="47" y2="53" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#22C55E" />
              <Stop offset="100%" stopColor="#15803D" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="55" rx="14" ry="3" fill="#16A34A" fillOpacity={0.16} />
          <Path d="M32 11C23 11 17 22 17 36C17 46 23.5 53 32 53C40.5 53 47 46 47 36C47 22 41 11 32 11Z" fill={`url(#${gid})`} />
          <Path d="M32 16C25.5 16 21.5 24.5 21.5 35.5C21.5 43.2 26 48.2 32 48.2C38 48.2 42.5 43.2 42.5 35.5C42.5 24.5 38.5 16 32 16Z" fill="#DCFCE7" />
          <Circle cx="32" cy="37" r="7.5" fill="#92400E" />
          <Circle cx="29.5" cy="34.5" r="2.2" fill="#F59E0B" fillOpacity={0.55} />
        </Svg>
      );

    case 'prod-alphonso-mango':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="20" y1="15" x2="46" y2="50" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FACC15" />
              <Stop offset="100%" stopColor="#EA580C" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="53" rx="15" ry="3" fill="#EA580C" fillOpacity={0.16} />
          <Path d="M37 15C25 15 17 25 19 38C21 48 31 52 40 48C48 44 50 32 45 22C43 18 40 15 37 15Z" fill={`url(#${gid})`} />
          <Ellipse cx="28" cy="27" rx="3" ry="5" fill="#FEF08A" fillOpacity={0.55} />
          <Path d="M38 15C41 11 46 11 48 14C44 16 41 16 38 15Z" fill="#16A34A" />
        </Svg>
      );

    case 'prod-onion':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="16" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#C084FC" />
              <Stop offset="100%" stopColor="#7E22CE" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#7E22CE" fillOpacity={0.15} />
          <Path d="M32 13L35 20C43 22 48 30 48 38C48 46.5 41 52 32 52C23 52 16 46.5 16 38C16 30 21 22 29 20L32 13Z" fill={`url(#${gid})`} />
          <Path d="M32 20C27 26 25 36 28 48M32 20C37 26 39 36 36 48" stroke="#F3E8FF" strokeWidth="1.8" strokeOpacity={0.6} />
        </Svg>
      );

    case 'prod-coriander':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="14" ry="3" fill="#15803D" fillOpacity={0.15} />
          <Path d="M32 50V24M32 40L21 30M32 34L43 25" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
          <Circle cx="32" cy="19" r="7.5" fill="#22C55E" />
          <Circle cx="20" cy="27" r="6.5" fill="#16A34A" />
          <Circle cx="44" cy="23" r="6.5" fill="#4ADE80" />
        </Svg>
      );

    case 'prod-lays-magic':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="17" y1="12" x2="47" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#3B82F6" />
              <Stop offset="100%" stopColor="#1D4ED8" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#1D4ED8" fillOpacity={0.16} />
          <Rect x="16.5" y="12" width="31" height="40" rx="6.5" fill={`url(#${gid})`} />
          <Path d="M16.5 18H47.5M16.5 46H47.5" stroke="#FDE047" strokeWidth="2.5" />
          <Circle cx="32" cy="32" r="9" fill="#FACC15" />
          <Rect x="23" y="29" width="18" height="6" rx="3" fill="#DC2626" />
        </Svg>
      );

    case 'prod-doritos':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#1C1917" fillOpacity={0.18} />
          <Rect x="16" y="12" width="32" height="40" rx="6" fill="#1C1917" />
          <Path d="M32 19L45 43H19L32 19Z" fill="#FC4C02" />
          <Path d="M32 26L39.5 40H24.5L32 26Z" fill="#FDE047" />
        </Svg>
      );

    case 'prod-bhujia':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#EF4444" />
              <Stop offset="100%" stopColor="#B91C1C" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#B91C1C" fillOpacity={0.16} />
          <Rect x="16" y="12" width="32" height="40" rx="6" fill={`url(#${gid})`} />
          <Circle cx="32" cy="32" r="10.5" fill="#FEF3C7" />
          <Path d="M26 30H38M25 34H37M28 27H36" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
        </Svg>
      );

    case 'prod-popcorn':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="14" ry="3" fill="#FC4C02" fillOpacity={0.16} />
          <Path d="M18 25H46L42 51H22L18 25Z" fill="#FC4C02" />
          <Path d="M25 25V51M32 25V51M39 25V51" stroke="#FFFFFF" strokeWidth="3.2" />
          <Circle cx="24" cy="21" r="5" fill="#FEF3C7" />
          <Circle cx="32" cy="18" r="5.8" fill="#FDE047" />
          <Circle cx="40" cy="21" r="5" fill="#FEF3C7" />
        </Svg>
      );

    case 'prod-coke-zero':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="54" rx="11" ry="2.8" fill="#18181B" fillOpacity={0.18} />
          <Rect x="21" y="12" width="22" height="40" rx="5.5" fill="#18181B" />
          <Rect x="21" y="20" width="22" height="12" fill="#DC2626" />
          <Rect x="24" y="10" width="16" height="3" rx="1.5" fill="#D4D4D8" />
          <Path d="M26 26H38" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <Rect x="24" y="15" width="3" height="33" rx="1.5" fill="#FFFFFF" fillOpacity={0.16} />
        </Svg>
      );

    case 'prod-cold-coffee':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="20" y1="22" x2="44" y2="50" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#92400E" />
              <Stop offset="100%" stopColor="#451A03" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="53" rx="12" ry="2.8" fill="#451A03" fillOpacity={0.16} />
          <Path d="M20 22H44L40 50H24L20 22Z" fill={`url(#${gid})`} />
          <Rect x="21" y="29" width="22" height="10" fill="#D97706" />
          <Path d="M18 22C18 18 24 15 32 15C40 15 46 18 46 22H18Z" fill="#FEF3C7" />
          <Path d="M35 16L39 8H44" stroke="#FC4C02" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'prod-orange-juice':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="20" y1="11" x2="44" y2="51" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FDBA74" />
              <Stop offset="100%" stopColor="#EA580C" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="13" ry="2.8" fill="#EA580C" fillOpacity={0.16} />
          <Path d="M20 18L24 11H40L44 18V51H20V18Z" fill={`url(#${gid})`} stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
          <Circle cx="32" cy="35" r="8" fill="#FDE047" />
          <Path d="M32 27C35 23 39 24 40 26C37 27 34 28 32 27Z" fill="#16A34A" />
        </Svg>
      );

    case 'prod-maggi':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="51" rx="18" ry="3" fill="#CA8A04" fillOpacity={0.16} />
          <Rect x="13" y="16" width="38" height="32" rx="5.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <Rect x="18" y="21" width="28" height="13" rx="3" fill="#DC2626" />
          <Path d="M20 40C23 37 26 43 29 40C32 37 35 43 38 40C41 37 44 43 46 40" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
        </Svg>
      );

    case 'prod-idli-batter':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="15" ry="3" fill="#16A34A" fillOpacity={0.14} />
          <Rect x="17" y="18" width="30" height="32" rx="6" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2.2" />
          <Rect x="15" y="15" width="34" height="7" rx="3.5" fill="#16A34A" />
          <Ellipse cx="32" cy="36" rx="8.5" ry="5" fill="#F8F7F5" stroke="#DCD9D3" strokeWidth="1.8" />
        </Svg>
      );

    case 'prod-momos':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="51" rx="18" ry="3" fill="#92400E" fillOpacity={0.16} />
          <Rect x="13" y="34" width="38" height="14" rx="4" fill="#B45309" />
          <Path d="M18 34C18 26 22 22 26 22C30 22 33 26 33 34H18Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
          <Path d="M31 34C31 26 35 22 39 22C43 22 46 26 46 34H31Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
          <Path d="M25 18C25 15 27 14 27 11M37 18C37 15 39 14 39 11" stroke="#A19C96" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'prod-dairy-milk':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="17" y1="12" x2="47" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#7C3AED" />
              <Stop offset="100%" stopColor="#4C1D95" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#4C1D95" fillOpacity={0.16} />
          <Rect x="17" y="12" width="30" height="40" rx="5" fill={`url(#${gid})`} />
          <Rect x="21" y="16" width="22" height="16" rx="2.5" fill="#78350F" />
          <Path d="M21 24H43M32 16V32" stroke="#92400E" strokeWidth="1.8" />
          <Rect x="22" y="37" width="20" height="8" rx="2" fill="#FDE047" />
        </Svg>
      );

    case 'prod-ice-cream':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="51" rx="16" ry="3" fill="#451A03" fillOpacity={0.16} />
          <Rect x="16" y="24" width="32" height="24" rx="5" fill="#78350F" />
          <Rect x="14" y="18" width="36" height="9" rx="4" fill="#FDE68A" />
          <Circle cx="32" cy="36" r="6.5" fill="#D97706" />
        </Svg>
      );

    case 'prod-croissant':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="12" y1="19" x2="52" y2="44" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FBBF24" />
              <Stop offset="100%" stopColor="#D97706" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="48" rx="19" ry="3" fill="#B45309" fillOpacity={0.16} />
          <Path d="M12 37C12 26 21 19 32 19C43 19 52 26 52 37C52 41 48.5 44 44.5 44H19.5C15.5 44 12 41 12 37Z" fill={`url(#${gid})`} />
          <Path d="M22 21L19 43M32 19V44M42 21L45 43" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </Svg>
      );

    case 'prod-oreo':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="16" ry="3" fill="#1D4ED8" fillOpacity={0.16} />
          <Rect x="15" y="14" width="34" height="36" rx="5.5" fill="#1D4ED8" />
          <Circle cx="32" cy="32" r="10.5" fill="#1C1917" />
          <Circle cx="32" cy="32" r="6.8" fill="#FFFFFF" />
          <Circle cx="32" cy="32" r="4.2" fill="#1C1917" />
        </Svg>
      );

    case 'prod-handwash':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="20" y1="23" x2="44" y2="51" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#2DD4BF" />
              <Stop offset="100%" stopColor="#0F766E" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="13" ry="2.8" fill="#0F766E" fillOpacity={0.16} />
          <Rect x="20" y="23" width="24" height="28" rx="6" fill={`url(#${gid})`} />
          <Rect x="26" y="16" width="12" height="7" rx="2" fill="#115E59" />
          <Path d="M32 16V10H41" stroke="#115E59" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx="32" cy="37" r="5" fill="#CCFBF1" />
        </Svg>
      );

    case 'prod-tissue':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="52" rx="18" ry="3" fill="#0284C7" fillOpacity={0.14} />
          <Rect x="13" y="29" width="38" height="20" rx="5" fill="#38BDF8" />
          <Path d="M23 29L27 16L35 20L41 15L42 29H23Z" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" strokeLinejoin="round" />
          <Rect x="21" y="37" width="22" height="5" rx="2.5" fill="#FFFFFF" fillOpacity={0.75} />
        </Svg>
      );

    case 'prod-greek-yogurt':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="52" rx="13" ry="2.8" fill="#4F46E5" fillOpacity={0.16} />
          <Path d="M18 22H46L42 49H22L18 22Z" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="2.2" strokeLinejoin="round" />
          <Rect x="16" y="17" width="32" height="6" rx="3" fill="#4F46E5" />
          <Circle cx="32" cy="36" r="6.8" fill="#6366F1" />
          <Circle cx="29" cy="34" r="2" fill="#C7D2FE" />
        </Svg>
      );

    case 'prod-green-tea':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="16" ry="3" fill="#15803D" fillOpacity={0.16} />
          <Rect x="15" y="16" width="34" height="34" rx="6" fill="#15803D" />
          <Rect x="21" y="22" width="22" height="22" rx="4" fill="#DCFCE7" />
          <Path d="M37 26C30 26 26 30 26 36C26 38 27 39 29 39C34 39 38 34 37 26Z" fill="#16A34A" />
        </Svg>
      );

    case 'prod-peanut-butter':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="18" y1="18" x2="46" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#F59E0B" />
              <Stop offset="100%" stopColor="#B45309" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#B45309" fillOpacity={0.16} />
          <Rect x="18" y="18" width="28" height="34" rx="6" fill={`url(#${gid})`} />
          <Rect x="20" y="12" width="24" height="7" rx="2" fill="#78350F" />
          <Rect x="18" y="27" width="28" height="14" fill="#FEF3C7" />
          <Ellipse cx="32" cy="34" rx="5.2" ry="3.5" fill="#B45309" />
        </Svg>
      );

    case 'prod-rolled-oats':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="54" rx="15" ry="3" fill="#1D4ED8" fillOpacity={0.16} />
          <Rect x="16" y="13" width="32" height="39" rx="5.5" fill="#1D4ED8" />
          <Rect x="20" y="21" width="24" height="20" rx="4" fill="#FEF3C7" />
          <Path d="M24 33C24 29 28 26 32 26C36 26 40 29 40 33H24Z" fill="#D97706" />
        </Svg>
      );

    case 'prod-wild-honey':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Defs>
            <LinearGradient id={gid} x1="20" y1="16" x2="44" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#FBBF24" />
              <Stop offset="100%" stopColor="#D97706" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="32" cy="54" rx="13" ry="2.8" fill="#D97706" fillOpacity={0.16} />
          <Path d="M20 22C20 18 24 16 32 16C40 16 44 18 44 22V46C44 50 40 52 32 52C24 52 20 50 20 46V22Z" fill={`url(#${gid})`} />
          <Rect x="23" y="11" width="18" height="6" rx="2" fill="#92400E" />
          <Rect x="22" y="28" width="20" height="13" rx="3" fill="#FEF3C7" />
          <Path d="M32 30L36 33V37L32 39L28 37V33L32 30Z" fill="#D97706" />
        </Svg>
      );

    case 'prod-ors-electrolyte':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="54" rx="14" ry="3" fill="#0284C7" fillOpacity={0.16} />
          <Rect x="17" y="12" width="30" height="40" rx="5" fill="#0284C7" />
          <Rect x="21" y="17" width="22" height="30" rx="2.5" fill="#E0F2FE" />
          <Path d="M32 24C28 29 26 32 26 35C26 38.3 28.7 41 32 41C35.3 41 38 38.3 38 35C38 32 36 29 32 24Z" fill="#0284C7" />
        </Svg>
      );

    case 'prod-vitc-fizz':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="54" rx="12" ry="2.8" fill="#EA580C" fillOpacity={0.16} />
          <Rect x="21" y="14" width="22" height="38" rx="6" fill="#FB923C" />
          <Rect x="23" y="10" width="18" height="6" rx="2" fill="#1C1917" />
          <Circle cx="32" cy="33" r="7.5" fill="#FDE047" />
          <Path d="M33 28L29.5 33.5H32.5L31.5 38L35 32.5H32L33 28Z" fill="#EA580C" />
        </Svg>
      );

    case 'prod-bandages':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="46" rx="18" ry="3" fill="#FC4C02" fillOpacity={0.14} />
          <Rect x="12" y="24" width="40" height="16" rx="8" fill="#FCD5BC" stroke="#FC4C02" strokeWidth="2" />
          <Rect x="25" y="24" width="14" height="16" fill="#FFFFFF" stroke="#FC4C02" strokeWidth="1.5" />
          <Circle cx="19" cy="30" r="1.3" fill="#EA580C" />
          <Circle cx="19" cy="34" r="1.3" fill="#EA580C" />
          <Circle cx="45" cy="30" r="1.3" fill="#EA580C" />
          <Circle cx="45" cy="34" r="1.3" fill="#EA580C" />
        </Svg>
      );

    case 'prod-baby-wipes':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="50" rx="18" ry="3" fill="#0284C7" fillOpacity={0.14} />
          <Rect x="12" y="22" width="40" height="24" rx="6" fill="#38BDF8" />
          <Rect x="22" y="18" width="20" height="7" rx="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.6" />
          <Path d="M32 31C29 31 27 33 27 36C27 38 29 39 32 39C35 39 37 38 37 36C37 33 35 31 32 31Z" fill="#DCFCE7" />
        </Svg>
      );

    case 'prod-pet-treats':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="54" rx="15" ry="3" fill="#CA8A04" fillOpacity={0.16} />
          <Rect x="16" y="13" width="32" height="39" rx="5.5" fill="#FACC15" />
          <Path d="M23 30C21 28 19 29 19 32C19 35 21 36 23 34H41C43 36 45 35 45 32C45 29 43 28 41 30H23Z" fill="#78350F" />
        </Svg>
      );

    case 'prod-usbc-cable':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="14" ry="2.8" fill="#1C1917" fillOpacity={0.15} />
          <Circle cx="32" cy="34" r="14" stroke="#1C1917" strokeWidth="4.5" />
          <Rect x="26" y="12" width="12" height="10" rx="2.5" fill="#FC4C02" />
          <Rect x="28" y="8" width="8" height="4" rx="1" fill="#A19C96" />
        </Svg>
      );

    case 'prod-aa-batteries':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <Ellipse cx="32" cy="53" rx="15" ry="2.8" fill="#1C1917" fillOpacity={0.15} />
          <Rect x="18" y="16" width="12" height="34" rx="3" fill="#1C1917" />
          <Rect x="18" y="16" width="12" height="11" rx="2" fill="#D97706" />
          <Rect x="22" y="12" width="4" height="4" rx="1" fill="#A19C96" />
          <Rect x="34" y="16" width="12" height="34" rx="3" fill="#1C1917" />
          <Rect x="34" y="16" width="12" height="11" rx="2" fill="#D97706" />
          <Rect x="38" y="12" width="4" height="4" rx="1" fill="#A19C96" />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <G>
            <Circle
              cx="32"
              cy="32"
              r="20"
              fill={categoryId === 'fruits-veg' ? '#DCFCE7' : '#FFF1E8'}
            />
            <Path d="M22 25H42L40 44H24L22 25Z" fill="#FC4C02" />
            <Path
              d="M27 25V21C27 18.2 29.2 16 32 16C34.8 16 37 18.2 37 21V25"
              stroke="#1C1917"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </G>
        </Svg>
      );
  }
}
