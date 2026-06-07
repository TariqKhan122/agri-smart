import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { AgriColors, Radius, Spacing, Typography } from '../theme';

interface Props extends Pick<TextInputProps, 'keyboardType' | 'secureTextEntry' | 'autoCapitalize'> {
  label: string;
  icon?: React.ReactNode;
  value: string;
  onChangeText: (text: string) => void;
}

export default function InputField({ label, icon, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
        {icon && <View style={styles.iconSlot}>{icon}</View>}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor="#BDBDBD"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.label,
    color: '#555',
    marginBottom: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AgriColors.lightGrey,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: 14,
  },
  inputRowFocused: {
    borderColor: AgriColors.primaryGreen,
    backgroundColor: '#fff',
  },
  iconSlot: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 15,
    color: '#222',
  },
});
