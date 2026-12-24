// Expo config plugin: signs release builds with an upload keystore whose location and
// passwords come from Gradle properties (~/.gradle/gradle.properties or -P flags), never from the repo.
//   PARHAI_STORE_FILE, PARHAI_STORE_PASSWORD, PARHAI_KEY_ALIAS, PARHAI_KEY_PASSWORD
// Without them, release builds fall back to the debug keystore (installable, not store-ready).
const { withAppBuildGradle } = require('expo/config-plugins');

const SIGNING = `
        release {
            if (project.hasProperty('PARHAI_STORE_FILE')) {
                storeFile file(PARHAI_STORE_FILE)
                storePassword PARHAI_STORE_PASSWORD
                keyAlias PARHAI_KEY_ALIAS
                keyPassword PARHAI_KEY_PASSWORD
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let g = cfg.modResults.contents;
    if (!g.includes('PARHAI_STORE_FILE')) {
      g = g.replace(/signingConfigs \{/, `signingConfigs {${SIGNING}`);
      g = g.replace(
        /(release \{[^}]*?)signingConfig signingConfigs\.debug/,
        "$1signingConfig project.hasProperty('PARHAI_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
      );
    }
    cfg.modResults.contents = g;
    return cfg;
  });
};
