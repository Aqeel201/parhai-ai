// 06 Scan & crop
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, LayoutChangeEvent, PanResponder, Platform, Pressable, View } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';
import { router, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useTopInset } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Grad, IconBtn } from '@/components/ui';
import { C, F } from '@/theme';
import { pendingScan } from '@/utils';
import { containRect, frameToCrop, type Rect } from '@/logic/crop';
import { haptic } from '@/haptics';

const MODES = ['Whole page', 'One question', 'Diagram'];

export default function Scan() {
  const top = useTopInset();
  const params = useLocalSearchParams<{ uri?: string }>();
  const [perm, requestPerm] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const [photo, setPhoto] = useState<{ uri: string; width?: number; height?: number } | null>(params.uri ? { uri: params.uri } : null);
  const [size, setSize] = useState({ w: 390, h: 844 });
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState(Platform.OS === 'web');
  const [mode, setMode] = useState(1);
  const [torch, setTorch] = useState(false);
  const [frame, setFrame] = useState({ top: 262, height: 96 });
  const start = useRef(frame);
  const move = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => { start.current = frameRef.current; },
    onPanResponderMove: (_, g) => { const b = boxRef.current; setFrame({ ...start.current, top: Math.max(b.y - 20, Math.min(b.y + b.height - start.current.height + 20, start.current.top + g.dy)) }); },
  })).current;
  const resize = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => { start.current = frameRef.current; },
    onPanResponderMove: (_, g) => { const b = boxRef.current; setFrame({ ...start.current, height: Math.max(50, Math.min(b.y + b.height + 20 - start.current.top, start.current.height + g.dy)) }); },
  })).current;
  const frameRef = useRef(frame); frameRef.current = frame;
  // Where the photo is drawn (matches the <Image> style below) and the crop frame, in screen points.
  const box: Rect = { x: 16, y: 150, width: size.w - 32, height: Math.max(200, size.h - 350) };
  const boxRef = useRef(box); boxRef.current = box;
  const frameRect: Rect = { x: 26, y: frame.top, width: size.w - 52, height: frame.height };

  // Learn the photo's pixel size, then centre the frame on the middle of the picture.
  useEffect(() => {
    if (!photo?.uri) return;
    const place = (w: number, h: number) => {
      const shown = containRect(boxRef.current, w, h);
      setFrame({ top: Math.round(shown.y + shown.height * 0.3), height: Math.round(Math.max(60, shown.height * 0.4)) });
    };
    if (photo.width && photo.height) { place(photo.width, photo.height); return; }
    Image.getSize(photo.uri, (w, h) => { setPhoto((p) => (p && p.uri === photo.uri ? { ...p, width: w, height: h } : p)); place(w, h); }, () => {});
  }, [photo?.uri, photo?.width, size.w, size.h]);

  const cropping = !!photo || demo;
  const shoot = async () => {
    if (busy) return;
    haptic.light();
    if (!cropping) {
      try {
        // skipProcessing off so the photo is already rotated upright before we crop it.
        const p = await cam.current?.takePictureAsync({ quality: 0.8, skipProcessing: false });
        if (p) setPhoto({ uri: p.uri, width: p.width, height: p.height });
      } catch { setDemo(true); }
      return;
    }
    if (!photo?.uri) { // sample page (no real photo)
      pendingScan.uri = undefined; pendingScan.base64 = undefined; pendingScan.cropped = false;
      router.replace({ pathname: '/answer', params: { scan: '1', mode: MODES[mode] } });
      return;
    }
    setBusy(true);
    try {
      const out = await cropPhoto(photo, mode === 0 ? null : frameRect, box);
      pendingScan.uri = out.uri; pendingScan.base64 = out.base64; pendingScan.cropped = mode !== 0;
      router.replace({ pathname: '/answer', params: { scan: '1', mode: MODES[mode] } });
    } catch {
      haptic.error();
      Alert.alert('Could not crop the photo', 'Please try again, or pick another photo.');
    } finally { setBusy(false); }
  };
  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, base64: false, allowsEditing: false });
    if (!r.canceled && r.assets[0]) { setDemo(false); setPhoto({ uri: r.assets[0].uri, width: r.assets[0].width || undefined, height: r.assets[0].height || undefined }); }
  };
  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  const showCamera = !cropping && perm?.granted;
  return (
    <View style={{ flex: 1, backgroundColor: '#08130F' }} onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <StatusBar style="light" />
      <LinearGradient colors={['#33433e', '#08130F']} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
      {showCamera && <CameraView ref={cam} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} facing="back" enableTorch={torch} />}
      {cropping && (photo?.uri ? (
        <Image source={{ uri: photo.uri }} resizeMode="contain" style={{ position: 'absolute', left: box.x, width: box.width, top: box.y, height: box.height }} />
      ) : <MockPaper />)}
      {cropping && mode !== 0 && (
        <>
          {/* dim outside the crop frame */}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: frame.top, backgroundColor: 'rgba(8,10,25,0.62)' }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: frame.top + frame.height, bottom: 0, backgroundColor: 'rgba(8,10,25,0.62)' }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, width: 26, top: frame.top, height: frame.height, backgroundColor: 'rgba(8,10,25,0.62)' }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: 0, width: 26, top: frame.top, height: frame.height, backgroundColor: 'rgba(8,10,25,0.62)' }} />
          <View {...move.panHandlers} testID="crop-frame" style={{ position: 'absolute', left: 26, right: 26, top: frame.top, height: frame.height, borderWidth: 2, borderColor: 'rgba(255,255,255,0.95)', borderRadius: 12 }}>
            <Corner pos={{ left: -5, top: -5 }} b={['Left', 'Top']} r="TopLeft" />
            <Corner pos={{ right: -5, top: -5 }} b={['Right', 'Top']} r="TopRight" />
            <Corner pos={{ left: -5, bottom: -5 }} b={['Left', 'Bottom']} r="BottomLeft" />
            <View {...resize.panHandlers} style={{ position: 'absolute', right: -14, bottom: -14, width: 44, height: 44 }}>
              <Corner pos={{ right: 9, bottom: 9 }} b={['Right', 'Bottom']} r="BottomRight" />
            </View>
          </View>
        </>
      )}
      {!cropping && !perm?.granted && (
        <View style={{ position: 'absolute', left: 32, right: 32, top: 260, alignItems: 'center', gap: 12 }}>
          <Icon name="camera" size={44} color="#fff" />
          <T w={700} s={17} c="#fff" center>Allow camera to scan your question</T>
          <T s={13} c="rgba(255,255,255,0.75)" center>Only the cropped question is sent for the answer. Photos stay on your phone.</T>
          <Pressable onPress={requestPerm} style={{ marginTop: 6, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 20 }}><T w={700} c={C.p}>Allow camera</T></Pressable>
          <Pressable onPress={() => setDemo(true)}><T w={600} s={13} c={C.p300}>Use a sample page instead</T></Pressable>
        </View>
      )}

      <View style={{ position: 'absolute', top: top + 4, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconBtn name="close" flat color="#fff" style={{ backgroundColor: 'rgba(255,255,255,0.14)' }} onPress={close} testID="scan-close" />
        <T w={700} c="#fff">Scan question</T>
        <IconBtn name="bolt" flat color={torch ? C.gold : '#fff'} style={{ backgroundColor: 'rgba(255,255,255,0.14)' }} onPress={() => setTorch(!torch)} />
      </View>
      <View style={{ position: 'absolute', top: top + 57, left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.ink, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 999 }}>
          <Icon name="pencil" size={15} color={C.p300} />
          <T w={700} s={13} c="#fff" lh={17}>{cropping ? (mode === 0 ? 'The whole page will be used' : 'Drag the frame around one question') : 'Point at one question and tap the button'}</T>
        </View>
      </View>
      <View style={{ position: 'absolute', bottom: 140, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
        {MODES.map((m, k) => (
          <Pressable key={m} onPress={() => setMode(k)} style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1.5, borderColor: k === mode ? '#fff' : 'transparent', backgroundColor: k === mode ? '#fff' : 'rgba(255,255,255,0.12)' }}>
            <T w={600} s={13} lh={18} c={k === mode ? C.ink : '#fff'}>{m}</T>
          </Pressable>
        ))}
      </View>
      <View style={{ position: 'absolute', bottom: 42, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
        <Pressable onPress={pick} style={sq}><Icon name="image" size={22} color="#fff" /></Pressable>
        <Pressable testID="scan-shutter" onPress={shoot} style={{ width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
          <Grad style={{ width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' }}>
            {busy ? <ActivityIndicator color="#fff" /> : cropping ? <Icon name="check" size={28} sw={3} color="#fff" /> : <Icon name="camera" size={26} color="#fff" />}
          </Grad>
        </Pressable>
        <Pressable onPress={() => router.replace('/answer?type=1')} style={sq}><Icon name="text" size={22} color="#fff" /></Pressable>
      </View>
    </View>
  );
}
/** Crops the photo to the frame (or keeps the whole page), shrinks it and returns a JPEG with base64. */
async function cropPhoto(photo: { uri: string; width?: number; height?: number }, frame: Rect | null, box: Rect) {
  let w = photo.width, h = photo.height;
  if (!w || !h) {
    const s = await new Promise<{ w: number; h: number }>((res, rej) => Image.getSize(photo.uri, (a, b) => res({ w: a, h: b }), rej));
    w = s.w; h = s.h;
  }
  const actions: ImageManipulator.Action[] = [];
  let outW = w;
  if (frame) {
    const crop = frameToCrop(frame, box, w, h);
    if (crop) { actions.push({ crop }); outW = crop.width; }
  }
  if (outW > 1280) actions.push({ resize: { width: 1280 } });
  return ImageManipulator.manipulateAsync(photo.uri, actions, { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true });
}
const sq = { width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' } as const;

function Corner({ pos, b, r }: { pos: object; b: [string, string]; r: string }) {
  const st: any = { position: 'absolute', width: 26, height: 26, borderColor: C.p300, ...pos };
  st[`border${b[0]}Width`] = 5; st[`border${b[1]}Width`] = 5; st[`border${r}Radius`] = 10;
  return <View pointerEvents="none" style={st} />;
}

function MockPaper() {
  const P = ({ n, t, mt = 22 }: { n: string; t: string; mt?: number }) => (
    <T s={14} lh={22} c="#2b2b2b" style={{ fontFamily: F.math, marginTop: mt }}><T s={14} c="#2b2b2b" style={{ fontFamily: F.math, fontWeight: '700' }}>{n}</T> {t}</T>
  );
  return (
    <View style={{ position: 'absolute', left: 34, right: 34, top: 150, height: 470, backgroundColor: '#FBFAF6', borderRadius: 6, transform: [{ rotate: '-2.5deg' }], paddingVertical: 26, paddingHorizontal: 22, boxShadow: '0px 20px 50px rgba(0,0,0,0.5)' }}>
      <T s={11} c="#888">Calculus I (BS) · Assignment 3 · Differentiation</T>
      <View style={{ height: 1, backgroundColor: '#ddd', marginTop: 8, marginBottom: 16 }} />
      <P n="3." t="Find the slope of y = x³ − 2x at x = 1." mt={0} />
      <P n="4." t="Differentiate y = x² sin x with respect to x. Show your working." mt={36} />
      <P n="5." t="Use the chain rule to differentiate y = (3x + 1)⁵." mt={36} />
      <P n="6." t="Find dy/dx if y = ln(x² + 1)." />
      <P n="7." t="Find the maximum value of f(x) = 6x − x²." />
    </View>
  );
}
