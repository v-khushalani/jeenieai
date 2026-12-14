import { Capacitor } from '@capacitor/core';

/**
 * Native Android/iOS shell setup. No-op on the web.
 * - Hardware back button: go back in history; exit only on the home screen.
 * - Status bar matches brand navy; keyboard resizes the page so inputs stay visible.
 */
export async function initNativeShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const [{ App }, { StatusBar, Style }, { SplashScreen }] = await Promise.all([
      import('@capacitor/app'),
      import('@capacitor/status-bar'),
      import('@capacitor/splash-screen'),
    ]);

    App.addListener('backButton', ({ canGoBack }) => {
      const atRoot = window.location.pathname === '/' || window.location.pathname === '/dashboard';
      if (canGoBack && !atRoot) window.history.back();
      else App.exitApp();
    });

    await StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    await StatusBar.setBackgroundColor({ color: '#013062' }).catch(() => {});
    await StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    await SplashScreen.hide().catch(() => {});
  } catch (e) {
    console.warn('[nativeShell] init failed', e);
  }
}
