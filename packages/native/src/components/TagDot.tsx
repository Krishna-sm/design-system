import { View, type ViewProps } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTokens } from '@base-ds/tokens/react-native';

export const TAG_DOT_SIZES = ['sm', 'md'] as const;
export type TagDotSize = (typeof TAG_DOT_SIZES)[number];

const DIAMETER_BY_SIZE: Record<TagDotSize, number> = {
  sm: 8,
  md: 10,
};

export type TagDotSlice = {
  color: string;
  startAngle: number;
  endAngle: number;
};

export type TagDotFillResolution =
  | { mode: 'solid'; color: string }
  | { mode: 'pie'; slices: TagDotSlice[] };

/**
 * Resolves a single fill or up to four distinct fills (weighted by repetition)
 * into either a solid color or clockwise pie sectors in degrees (`0..360`).
 */
export function resolveTagDotFills(
  fill: string | undefined,
  fills: readonly string[] | undefined,
  fallbackColor: string
): TagDotFillResolution {
  const counts = new Map<string, number>();
  for (const color of fills ?? []) {
    if (counts.has(color) || counts.size < 4) {
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
  }
  if (counts.size <= 1) {
    return {
      mode: 'solid',
      color: counts.keys().next().value ?? fill ?? fallbackColor,
    };
  }

  let total = 0;
  for (const count of counts.values()) total += count;

  let startAngle = 0;
  const slices: TagDotSlice[] = [];
  for (const [color, count] of counts) {
    const endAngle = startAngle + (count / total) * 360;
    slices.push({ color, startAngle, endAngle });
    startAngle = endAngle;
  }
  return { mode: 'pie', slices };
}

function sectorPath(radius: number, startAngle: number, endAngle: number): string {
  const toRadians = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const startRad = toRadians(startAngle);
  const endRad = toRadians(endAngle);
  const x1 = radius + radius * Math.cos(startRad);
  const y1 = radius + radius * Math.sin(startRad);
  const x2 = radius + radius * Math.cos(endRad);
  const y2 = radius + radius * Math.sin(endRad);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${radius} ${radius} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export type TagDotProps = Omit<ViewProps, 'children'> & {
  size?: TagDotSize;
} & ({ fill?: string; fills?: never } | { fill?: never; fills: readonly string[] });

/**
 * A circular color dot. Pass one `fill`, or `fills` for up to four pie slices
 * in input order (repeated fills take a larger share). Pair with a text label
 * so color is never the sole identifier.
 */
export function TagDot({ fill, fills, size = 'md', style, ...props }: TagDotProps) {
  const tokens = useTokens();
  const diameter = DIAMETER_BY_SIZE[size];
  const radius = diameter / 2;
  const resolved = resolveTagDotFills(fill, fills, tokens.colors.inkExtraMuted);

  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      {...props}
      style={[
        {
          width: diameter,
          height: diameter,
          borderRadius: radius,
          overflow: 'hidden',
          flexShrink: 0,
          backgroundColor: resolved.mode === 'solid' ? resolved.color : 'transparent',
        },
        style,
      ]}
    >
      {resolved.mode === 'pie' && (
        <Svg width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`}>
          {resolved.slices.map((slice) => (
            <Path
              key={`${slice.color}-${slice.startAngle}`}
              d={sectorPath(radius, slice.startAngle, slice.endAngle)}
              fill={slice.color}
            />
          ))}
        </Svg>
      )}
    </View>
  );
}
