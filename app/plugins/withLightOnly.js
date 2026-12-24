// Expo config plugin: the app is designed for a light theme only. Stop Android "force dark"
// from auto-inverting our colours when the phone is in dark mode (keeps text readable).
const { withAndroidStyles } = require('expo/config-plugins');

module.exports = function withLightOnly(config) {
  return withAndroidStyles(config, (cfg) => {
    const styles = cfg.modResults.resources.style || [];
    for (const st of styles) {
      if (st.$ && st.$.name === 'AppTheme') {
        st.item = (st.item || []).filter((i) => i.$.name !== 'android:forceDarkAllowed');
        st.item.push({ $: { name: 'android:forceDarkAllowed' }, _: 'false' });
      }
    }
    return cfg;
  });
};
