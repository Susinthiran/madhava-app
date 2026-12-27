import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { BrandColors } from '@/constants/theme';

interface ArtProps {
  size?: number;
}

/**
 * Refined peacock feather emblem inspired by Lord Krishna's mukuta.
 */
export function PeacockFeatherEmblem({ size = 120 }: ArtProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160" accessibilityRole="image" accessibilityLabel="Peacock feather emblem">
      <Defs>
        <RadialGradient id="pfHalo" cx="50%" cy="48%" r="50%">
          <Stop offset="0%" stopColor={BrandColors.gold} stopOpacity="0.28" />
          <Stop offset="65%" stopColor={BrandColors.peacockGreen} stopOpacity="0.08" />
          <Stop offset="100%" stopColor={BrandColors.deepNavy} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="pfPlume" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={BrandColors.peacockLight} />
          <Stop offset="55%" stopColor={BrandColors.peacockGreen} />
          <Stop offset="100%" stopColor={BrandColors.peacockDeep} />
        </LinearGradient>
        <LinearGradient id="pfGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={BrandColors.goldLight} />
          <Stop offset="100%" stopColor={BrandColors.goldDeep} />
        </LinearGradient>
      </Defs>

      <Circle cx="80" cy="80" r="76" fill="url(#pfHalo)" />
      <Circle cx="80" cy="80" r="64" fill="none" stroke="url(#pfGold)" strokeWidth="1.5" strokeOpacity="0.65" />
      <Circle cx="80" cy="80" r="57" fill="none" stroke={BrandColors.gold} strokeWidth="0.7" strokeOpacity="0.32" />

      <G transform="rotate(14 80 76)">
        <Path
          d="M80 28 C105 32, 114 66, 98 92 C90 105, 83 114, 80 120 C77 114, 70 105, 62 92 C46 66, 55 32, 80 28 Z"
          fill="url(#pfPlume)"
        />
        <Path
          d="M80 34 C99 38, 106 66, 93 88 C86 100, 81 108, 80 112"
          fill="none"
          stroke={BrandColors.goldLight}
          strokeWidth="0.9"
          strokeOpacity="0.5"
        />
        <Path
          d="M80 76 Q81 106 76 132"
          fill="none"
          stroke="url(#pfGold)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <Ellipse cx="80" cy="60" rx="18" ry="20" fill="url(#pfGold)" />
        <Ellipse cx="80" cy="59" rx="12" ry="14" fill={BrandColors.peacockDeep} />
        <Ellipse cx="80" cy="57" rx="6.8" ry="8.2" fill={BrandColors.deepNavy} />
        <Circle cx="82.5" cy="54.2" r="2.2" fill={BrandColors.cream} />
      </G>

      {/* Delicate golden bansuri flute */}
      <G transform="translate(36 122)">
        <Path
          d="M0 4 Q44 0 88 4"
          stroke="url(#pfGold)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <Circle cx="24" cy="2.6" r="1.4" fill={BrandColors.deepNavy} />
        <Circle cx="36" cy="2.2" r="1.4" fill={BrandColors.deepNavy} />
        <Circle cx="48" cy="2.2" r="1.4" fill={BrandColors.deepNavy} />
        <Circle cx="60" cy="2.6" r="1.4" fill={BrandColors.deepNavy} />
      </G>
    </Svg>
  );
}

/**
 * Serene, minimalist Lord Krishna inspired silhouette with glowing halo,
 * peacock feather crown, and golden bansuri flute for Welcome & Divine Space.
 */
export function KrishnaFluteIllustration({ width = 260, height = 260 }: { width?: number; height?: number }) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 280 280"
      accessibilityRole="image"
      accessibilityLabel="Lord Krishna divine silhouette playing flute"
    >
      <Defs>
        <RadialGradient id="divineAura" cx="50%" cy="42%" r="48%">
          <Stop offset="0%" stopColor={BrandColors.goldLight} stopOpacity="0.42" />
          <Stop offset="42%" stopColor={BrandColors.gold} stopOpacity="0.16" />
          <Stop offset="78%" stopColor={BrandColors.peacockGreen} stopOpacity="0.06" />
          <Stop offset="100%" stopColor={BrandColors.deepNavy} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={BrandColors.goldDeep} />
          <Stop offset="50%" stopColor={BrandColors.goldLight} />
          <Stop offset="100%" stopColor={BrandColors.gold} />
        </LinearGradient>
        <LinearGradient id="silhouetteGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={BrandColors.royalBlueLight} />
          <Stop offset="100%" stopColor={BrandColors.deepNavy} />
        </LinearGradient>
      </Defs>

      {/* Luminous golden halo */}
      <Circle cx="140" cy="118" r="122" fill="url(#divineAura)" />
      <Circle cx="140" cy="118" r="96" fill="none" stroke="url(#goldStroke)" strokeWidth="1.2" strokeOpacity="0.55" />
      <Circle cx="140" cy="118" r="82" fill="none" stroke={BrandColors.gold} strokeWidth="0.7" strokeDasharray="4 6" strokeOpacity="0.42" />

      {/* Gentle celestial sparkles */}
      <Circle cx="52" cy="72" r="2" fill={BrandColors.goldLight} opacity="0.75" />
      <Circle cx="230" cy="84" r="1.8" fill={BrandColors.goldLight} opacity="0.7" />
      <Circle cx="68" cy="186" r="1.5" fill={BrandColors.cream} opacity="0.55" />
      <Circle cx="216" cy="176" r="1.8" fill={BrandColors.gold} opacity="0.6" />
      <Circle cx="192" cy="40" r="1.4" fill={BrandColors.cream} opacity="0.6" />
      <Circle cx="86" cy="44" r="1.5" fill={BrandColors.goldLight} opacity="0.5" />

      {/* Stylized Lord Krishna bust & head silhouette */}
      <Path
        d="M84 238 C86 196, 102 172, 122 162 C112 152, 108 134, 113 118 C117 104, 129 94, 144 95 C159 96, 168 109, 167 124 C166 138, 159 149, 154 156 C162 162, 186 174, 198 202 C202 212, 204 226, 204 238 Z"
        fill="url(#silhouetteGrad)"
        stroke="url(#goldStroke)"
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />

      {/* Graceful crown (mukuta) band */}
      <Path
        d="M114 114 C122 96, 152 94, 166 112"
        fill="none"
        stroke="url(#goldStroke)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <Path
        d="M126 98 L142 78 L156 98 Z"
        fill={BrandColors.gold}
        opacity="0.9"
      />

      {/* Radiant peacock feather in crown */}
      <G transform="translate(132 24) rotate(22 22 46)">
        <Path
          d="M20 8 C34 10, 40 28, 31 44 C26 52, 22 57, 20 62 C18 57, 14 52, 9 44 C0 28, 6 10, 20 8 Z"
          fill={BrandColors.peacockGreen}
        />
        <Ellipse cx="20" cy="25" rx="9.5" ry="10.5" fill={BrandColors.gold} />
        <Ellipse cx="20" cy="24.5" rx="6" ry="7" fill={BrandColors.peacockDeep} />
        <Ellipse cx="20" cy="23.5" rx="3.2" ry="4" fill={BrandColors.deepNavy} />
        <Circle cx="21.2" cy="22.2" r="1.1" fill={BrandColors.cream} />
      </G>

      {/* Delicate golden bansuri flute held gently across */}
      <G transform="rotate(-11 140 156)">
        <Path
          d="M78 156 L216 156"
          stroke="url(#goldStroke)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Circle cx="122" cy="156" r="1.6" fill={BrandColors.deepNavy} />
        <Circle cx="136" cy="156" r="1.6" fill={BrandColors.deepNavy} />
        <Circle cx="150" cy="156" r="1.6" fill={BrandColors.deepNavy} />
        <Circle cx="164" cy="156" r="1.6" fill={BrandColors.deepNavy} />
        <Circle cx="178" cy="156" r="1.6" fill={BrandColors.deepNavy} />
        {/* Tassel accent */}
        <Path
          d="M212 158 L216 178"
          stroke={BrandColors.goldLight}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <Circle cx="216" cy="180" r="3" fill={BrandColors.peacockLight} />
      </G>

      {/* Soft lotus pedestal curve */}
      <Path
        d="M66 238 Q140 222 214 238"
        fill="none"
        stroke="url(#goldStroke)"
        strokeWidth="1.6"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <Path
        d="M92 246 Q140 236 188 246"
        fill="none"
        stroke={BrandColors.peacockLight}
        strokeWidth="1"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
    </Svg>
  );
}
