import { RNHostView } from '@expo/ui/jetpack-compose';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';
import {
  RenewalCalendar as RenewalCalendarRn,
  type RenewalCalendarProps,
} from '@/components/RenewalCalendarRn';

export function RenewalCalendar(props: RenewalCalendarProps) {
  return (
    <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
      <RenewalCalendarRn {...props} />
    </RNHostView>
  );
}
