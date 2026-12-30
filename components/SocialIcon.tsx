import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useApp } from '@/lib/app-context';

export type SocialName = 'github' | 'instagram' | 'linkedin';

export function SocialIcon({ name, size = 20 }: { name: SocialName; size?: number }) {
  const { scheme } = useApp();
  return (
    <FontAwesome6
      name={name}
      iconStyle="brand"
      size={size}
      color={scheme === 'dark' ? '#F5F5F3' : '#111111'}
    />
  );
}
