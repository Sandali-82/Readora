import { StyleSheet } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { theme } from '@/theme';

// The splash artwork is drawn in a 360 x 780 space and scaled to cover the screen.
const { colors } = theme;

const SPARKLE_PATH =
  'M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z';
const LEAF_PATH = 'M0 0 C 12 -22 12 -58 0 -90 C -12 -58 -12 -22 0 0 Z';

const SPARKLES = [
  { x: 52, y: 70, scale: 0.8, opacity: 0.9 },
  { x: 305, y: 96, scale: 1, opacity: 0.8 },
  { x: 120, y: 150, scale: 0.6, opacity: 0.7 },
  { x: 250, y: 200, scale: 0.7, opacity: 0.8 },
  { x: 36, y: 300, scale: 0.9, opacity: 0.7 },
  { x: 322, y: 330, scale: 0.6, opacity: 0.8 },
  { x: 90, y: 470, scale: 0.7, opacity: 0.6 },
  { x: 275, y: 520, scale: 0.8, opacity: 0.7 },
  { x: 180, y: 585, scale: 1, opacity: 0.9 },
  { x: 215, y: 610, scale: 0.5, opacity: 0.8 },
];

// x, y is the base of the leaf. rotate is in degrees and scale is the size.
const LEAVES = [
  { x: 20, y: 790, rotate: 8, scale: 2.4, light: false },
  { x: 55, y: 790, rotate: -14, scale: 2.0, light: true },
  { x: 85, y: 790, rotate: 22, scale: 1.5, light: false },
  { x: 8, y: 790, rotate: -6, scale: 1.7, light: true },
  { x: 120, y: 790, rotate: 40, scale: 1.0, light: true },
  { x: 340, y: 790, rotate: -8, scale: 2.5, light: false },
  { x: 305, y: 790, rotate: 14, scale: 2.0, light: true },
  { x: 275, y: 790, rotate: -24, scale: 1.5, light: false },
  { x: 352, y: 790, rotate: 6, scale: 1.7, light: true },
  { x: 240, y: 790, rotate: -42, scale: 1.0, light: true },
];

export default function SplashBackground() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 360 780"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.splashTop} />
          <Stop offset="0.42" stopColor={colors.splashMid} />
          <Stop offset="0.72" stopColor={colors.splashLow} />
          <Stop offset="1" stopColor={colors.splashBottom} />
        </LinearGradient>
        <RadialGradient id="logoGlow" cx="180" cy="230" r="170" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="bookGlow" cx="180" cy="650" r="200" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={colors.splashGlow} stopOpacity="0.95" />
          <Stop offset="1" stopColor={colors.splashGlow} stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Rect x="0" y="0" width="360" height="780" fill="url(#sky)" />
      <Rect x="0" y="0" width="360" height="780" fill="url(#logoGlow)" />

      <Ellipse cx="70" cy="470" rx="110" ry="26" fill="#FFFFFF" opacity={0.12} />
      <Ellipse cx="300" cy="430" rx="120" ry="24" fill="#FFFFFF" opacity={0.1} />
      <Ellipse cx="190" cy="545" rx="170" ry="30" fill="#FFFFFF" opacity={0.1} />

      {SPARKLES.map(sparkle => (
        <G
          key={`${sparkle.x}-${sparkle.y}`}
          transform={`translate(${sparkle.x} ${sparkle.y}) scale(${sparkle.scale})`}
          opacity={sparkle.opacity}
        >
          <Path d={SPARKLE_PATH} fill="#FFFFFF" />
        </G>
      ))}

      <Rect x="0" y="420" width="360" height="360" fill="url(#bookGlow)" />

      {LEAVES.map(leaf => (
        <G
          key={`${leaf.x}-${leaf.rotate}`}
          transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rotate}) scale(${leaf.scale})`}
        >
          <Path
            d={LEAF_PATH}
            fill={leaf.light ? colors.splashLeafLight : colors.splashLeaf}
          />
        </G>
      ))}

      <Path
        d="M44 652 C 90 634 140 636 180 658 L180 708 C 140 688 90 686 44 704 Z"
        fill={colors.splashLeaf}
      />
      <Path
        d="M316 652 C 270 634 220 636 180 658 L180 708 C 220 688 270 686 316 704 Z"
        fill={colors.splashLeaf}
      />
      <Path
        d="M52 640 C 92 622 140 624 180 646 L180 692 C 140 674 92 674 52 690 Z"
        fill={colors.splashPage}
      />
      <Path
        d="M308 640 C 268 622 220 624 180 646 L180 692 C 220 674 268 674 308 690 Z"
        fill={colors.splashPage}
      />
      <Path
        d="M70 650 C 100 638 140 640 170 656 M70 662 C 100 650 140 652 170 668 M290 650 C 260 638 220 640 190 656 M290 662 C 260 650 220 652 190 668"
        stroke="#D9B56E"
        strokeWidth="1.2"
        strokeOpacity={0.6}
        fill="none"
      />
      <Path d="M180 646 L180 692" stroke="#D9B56E" strokeWidth="1.5" />
    </Svg>
  );
}