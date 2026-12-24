import Svg, { Path, Circle, Rect, Ellipse } from 'react-native-svg';

type El = ['p', string] | ['c', number, number, number] | ['r', number, number, number, number, number] | ['e', number, number, number, number, number];
const SPARK: El[] = [['p', 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z'], ['p', 'M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z']];
const CAMERA: El[] = [['p', 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z'], ['c', 12, 13, 3]];
const LEAF: El[] = [['p', 'M11 20A7 7 0 0 1 4 13c0-6 6-10 16-10 0 10-4 16-10 16z'], ['p', 'M4 21c3-5 7-8 12-10']];
const USERS: El[] = [['c', 9, 8, 4], ['p', 'M2 21a7 7 0 0 1 14 0'], ['p', 'M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-4-6.3']];
const GLOBE: El[] = [['c', 12, 12, 10], ['p', 'M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20']];

export const ICONS = {
  back: [['p', 'm15 18-6-6 6-6']],
  chev: [['p', 'm9 18 6-6-6-6']],
  close: [['p', 'M18 6 6 18M6 6l12 12']],
  check: [['p', 'M20 6 9 17l-5-5']],
  bolt: [['p', 'M13 2 3 14h9l-1 8 10-12h-9z']],
  spark: SPARK,
  camera: CAMERA,
  image: [['r', 3, 3, 18, 18, 2], ['c', 9, 9, 2], ['p', 'm21 15-5-5L5 21']],
  mic: [['r', 9, 2, 6, 12, 3], ['p', 'M19 10v1a7 7 0 0 1-14 0v-1'], ['p', 'M12 18v4']],
  bell: [['p', 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'], ['p', 'M10.3 21a1.9 1.9 0 0 0 3.4 0']],
  home: [['p', 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z']],
  target: [['c', 12, 12, 10], ['c', 12, 12, 6], ['c', 12, 12, 2]],
  chart: [['p', 'M3 3v18h18'], ['p', 'M7 15l4-4 3 3 5-6']],
  user: [['c', 12, 8, 4], ['p', 'M4 21a8 8 0 0 1 16 0']],
  flame: [['p', 'M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-4-1-6 1-9.5z']],
  bookmark: [['p', 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z']],
  volume: [['p', 'M11 5 6 9H2v6h4l5 4z'], ['p', 'M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14']],
  send: [['p', 'M22 2 11 13'], ['p', 'M22 2 15 22l-4-9-9-4 20-7z']],
  globe: GLOBE,
  shield: [['p', 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z']],
  bulb: [['p', 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z']],
  clock: [['c', 12, 12, 10], ['p', 'M12 6v6l4 2']],
  flag: [['p', 'M4 22V4s1-1 4-1 5 2 8 2 4-1 4-1v11s-1 1-4 1-5-2-8-2-4 1-4 1']],
  pencil: [['p', 'M12 20h9'], ['p', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z']],
  more: [['c', 5, 12, 1], ['c', 12, 12, 1], ['c', 19, 12, 1]],
  refresh: [['p', 'M21 12a9 9 0 1 1-3-6.7L21 8'], ['p', 'M21 3v5h-5']],
  crown: [['p', 'M2 20h20M3 7l4 5 5-7 5 7 4-5-2 11H5z']],
  book: [['p', 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z'], ['p', 'M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5']],
  calendar: [['r', 3, 4, 18, 18, 2], ['p', 'M16 2v4M8 2v4M3 10h18']],
  mail: [['r', 2, 4, 20, 16, 2], ['p', 'm22 7-10 6L2 7']],
  lock: [['r', 4, 11, 16, 10, 2], ['p', 'M8 11V7a4 4 0 0 1 8 0v4']],
  eye: [['p', 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z'], ['c', 12, 12, 3]],
  users: USERS,
  logout: [['p', 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9']],
  leaf: LEAF,
  flask: [['p', 'M9 2h6M10 2v6L4 19a2 2 0 0 0 1.8 3h12.4A2 2 0 0 0 20 19L14 8V2'], ['p', 'M7 15h10']],
  atom: [['c', 12, 12, 1.5], ['e', 12, 12, 10, 4, 0], ['e', 12, 12, 10, 4, 60], ['e', 12, 12, 10, 4, 120]],
  pi: [['p', 'M4 7h16M8 7v13M16 7v10a3 3 0 0 0 3 3']],
  text: [['p', 'M4 7V4h16v3M9 20h6M12 4v16']],
  cards: [['r', 3, 6, 14, 15, 2], ['p', 'M7 3h12a2 2 0 0 1 2 2v12']],
  trophy: [['p', 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z'], ['p', 'M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4']],
  plus: [['p', 'M12 5v14M5 12h14']],
  info: [['c', 12, 12, 10], ['p', 'M12 16v-4M12 8h.01']],
  trash: [['p', 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6']],
  link: [['p', 'M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6']],
  google: [],
} satisfies Record<string, El[]>;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = '#0F2A22', sw = 2, fill = 'none' }: { name: IconName; size?: number; color?: string; sw?: number; fill?: string }) {
  if (name === 'google') return <GoogleG size={size} />;
  const els = ICONS[name] as El[];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {els.map((e, i) => {
        if (e[0] === 'p') return <Path key={i} d={e[1]} />;
        if (e[0] === 'c') return <Circle key={i} cx={e[1]} cy={e[2]} r={e[3]} />;
        if (e[0] === 'r') return <Rect key={i} x={e[1]} y={e[2]} width={e[3]} height={e[4]} rx={e[5]} />;
        return <Ellipse key={i} cx={e[1]} cy={e[2]} rx={e[3]} ry={e[4]} fill="none" transform={e[5] ? `rotate(${e[5]} 12 12)` : undefined} />;
      })}
    </Svg>
  );
}

function GoogleG({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <Path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <Path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <Path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </Svg>
  );
}
