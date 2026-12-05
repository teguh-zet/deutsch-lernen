import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Ganti appId bila ingin (format domain terbalik, unik di HP-mu)
  appId: 'id.pribadi.deutschlernen',
  appName: 'Deutsch lernen',
  webDir: 'dist',
  backgroundColor: '#121212',
  android: {
    // izinkan http://localhost saat live-reload; build rilis tetap memuat file lokal
    allowMixedContent: false,
    // Privasi: WebView tidak bisa diinspeksi dari komputer lain lewat USB
    webContentsDebuggingEnabled: false,
  },
  ios: {
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#121212',
      showSpinner: false,
    },
    StatusBar: {
      backgroundColor: '#121212',
      style: 'DARK',
      overlaysWebView: false,
    },
  },
};

export default config;
