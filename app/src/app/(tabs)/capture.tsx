// Placeholder route behind the centre Scan button; the tab bar opens /scan instead.
import { Redirect } from 'expo-router';
export default function Capture() { return <Redirect href="/scan" />; }
