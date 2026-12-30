import { Picker } from '@expo/ui/community/picker';
import { useApp } from '@/lib/app-context';
import { colorsFor } from '@/lib/theme';

export interface InlinePickerOption {
  value: string;
  label: string;
}

export interface InlinePickerProps {
  value: string;
  options: InlinePickerOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function InlinePicker({ value, options, onChange, disabled }: InlinePickerProps) {
  const { scheme, settings } = useApp();
  const colors = colorsFor(scheme, settings.highContrast);
  return (
    <Picker
      enabled={!disabled}
      selectedValue={value}
      onValueChange={(next) => {
        const text = String(next);
        if (text !== value) onChange(text);
      }}
      style={{
        minWidth: 150,
        maxWidth: 190,
        borderWidth: 0,
        backgroundColor: 'transparent',
      }}
    >
      {options.map((option) => (
        <Picker.Item
          key={option.value}
          label={option.label}
          value={option.value}
          color={colors.ink}
        />
      ))}
    </Picker>
  );
}
