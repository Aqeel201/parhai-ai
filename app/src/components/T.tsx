import { Text, TextProps, TextStyle, StyleProp } from 'react-native';
import { C, F } from '@/theme';

type W = 400 | 500 | 600 | 700 | 800;
export type TProps = TextProps & {
  w?: W; s?: number; c?: string; urdu?: boolean; math?: boolean; center?: boolean; lh?: number;
  style?: StyleProp<TextStyle>;
};
/** Text with the design fonts: Inter by weight, Noto Nastaliq Urdu for Urdu, serif for maths. */
export function T({ w = 400, s = 15, c = C.ink, urdu, math, center, lh, style, ...rest }: TProps) {
  const fontFamily = urdu ? (w >= 700 ? F.urduBold : F.urdu) : math ? F.math : F[w];
  const lineHeight = lh ?? Math.round(s * (urdu ? 1.9 : 1.4));
  return (
    <Text
      {...rest}
      style={[
        { fontFamily, fontSize: s, color: c, lineHeight },
        math && w >= 700 ? { fontWeight: '700' } : null,
        urdu ? { writingDirection: 'rtl', textAlign: 'right' } : null,
        center ? { textAlign: 'center' } : null,
        style,
      ]}
    />
  );
}
