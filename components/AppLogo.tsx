import { Image } from 'react-native';

const ICON = require('../assets/images/icon.png');

export function AppLogo({ size = 56 }: { size?: number }) {
  return (
    <Image
      source={ICON}
      accessibilityLabel="Glimbo logo"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
      }}
      resizeMode="cover"
    />
  );
}
