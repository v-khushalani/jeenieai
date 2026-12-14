import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ai.jeenie.app',
  appName: 'JEEnie AI',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#013062',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#013062',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#013062',
      overlaysWebView: false,
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
  },
};

export default config;
