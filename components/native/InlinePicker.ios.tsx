import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { font, foregroundStyle, pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
import { useApp } from '@/lib/app-context';
import { colorsFor } from '@/lib/theme';
import { fontSizeScale } from '@/lib/validation';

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

export function InlinePicker({ value, options, onChange }: InlinePickerProps) {
  const { scheme, settings } = useApp();
  const colors = colorsFor(scheme, settings.highContrast);
  const scale = fontSizeScale(settings.fontSize);
  const selected = options.find((option) => option.value === value) ?? options[0];
  return (
    <Host
      matchContents
      colorScheme={scheme}
      seedColor={colors.accent}
      style={{ backgroundColor: 'transparent' }}
    >
      <Picker
        label={
          <Text
            modifiers={[
              font({
                size: 15 * scale,
                ...(settings.dyslexicFont
                  ? { family: 'OpenDyslexic-Regular' }
                  : {}),
              }),
              foregroundStyle(colors.ink),
            ]}
          >
            {selected?.label ?? ''}
          </Text>
        }
        selection={value}
        onSelectionChange={(next) => {
          const text = String(next);
          if (text !== value) onChange(text);
        }}
        modifiers={[pickerStyle('menu')]}
      >
        {options.map((option) => (
          <Text
            key={option.value}
            modifiers={[
              tag(option.value),
              font({
                size: 15 * scale,
                ...(settings.dyslexicFont
                  ? { family: 'OpenDyslexic-Regular' }
                  : {}),
              }),
            ]}
          >
            {option.label}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}
