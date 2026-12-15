import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.omnoralabs.noxis',
  appName: 'Noxis Management Hub',
  webDir: 'out',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_noxis',
      iconColor: '#2563EB',
    },
  },
};

export default config;
