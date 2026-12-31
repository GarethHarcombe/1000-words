import React, { useState } from 'react';
import { StyleSheet, Switch, TouchableOpacity, View } from 'react-native';

import Colors from '@/constants/Colors';
import { ProfileScreen } from '@/components/profile/ProfileScreen';
import { ProfileText } from '@/components/profile/ProfileText';
import { useSettings, type Settings } from '@/contexts/SettingsContext';
import { LANGUAGE_NAMES, useUserContext } from '@/contexts/UserContext';
import { useWords } from '@/contexts/WordContext';
import { resetWord } from '@/utils/wordScheduler';

export default function SettingsScreen() {
  return (
    <ProfileScreen title="Settings" subtitle="Flashcards">
      <SettingSwitch
        setting="autoplay"
        label="Say words aloud"
        detail="Play each word when its card appears"
      />
      <SettingSwitch
        setting="haptics"
        label="Vibration"
        detail="Vibrate for right and wrong answers"
      />
      <ResetProgress />
      <ProfileText style={styles.dedication}>
        In memory of Tadcu.{'\n'}Cymro balch - a proud Welshman
      </ProfileText>
    </ProfileScreen>
  );
}

function SettingSwitch({
  setting,
  label,
  detail,
}: {
  setting: keyof Settings;
  label: string;
  detail: string;
}) {
  const { settings, setSetting } = useSettings();

  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <ProfileText>{label}</ProfileText>
        <ProfileText style={styles.detail}>{detail}</ProfileText>
      </View>
      <Switch
        value={settings[setting]}
        onValueChange={(value) => setSetting(setting, value)}
        trackColor={{ false: Colors.light.backgroundGrey, true: Colors.light.upperButtonGradient }}
        thumbColor="#fff"
        accessibilityLabel={label}
      />
    </View>
  );
}

function ResetProgress() {
  const { language } = useUserContext();
  const { setWords } = useWords();
  const [step, setStep] = useState<'idle' | 'confirm' | 'done'>('idle');
  const name = LANGUAGE_NAMES[language];

  const reset = () => {
    setWords((words) => words.map(resetWord));
    setStep('done');
  };

  if (step === 'confirm') {
    return (
      <View style={styles.reset}>
        <ProfileText>Reset all {name} progress?</ProfileText>
        <ProfileText style={styles.detail}>
          Every word goes back to new. This can't be undone.
        </ProfileText>
        <View style={styles.buttons}>
          <TouchableOpacity
            onPress={() => setStep('idle')}
            style={styles.button}
            accessibilityRole="button"
          >
            <ProfileText style={styles.buttonText}>Cancel</ProfileText>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={reset}
            style={[styles.button, styles.dangerButton]}
            accessibilityRole="button"
          >
            <ProfileText style={[styles.buttonText, styles.dangerButtonText]}>Reset</ProfileText>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => setStep('confirm')}
      disabled={step === 'done'}
      style={styles.reset}
      accessibilityRole="button"
    >
      <ProfileText style={styles.danger}>
        {step === 'done' ? `${name} progress reset` : `Reset ${name} progress`}
      </ProfileText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingBottom: 18,
    marginBottom: 18,
    borderBottomWidth: 1,
    borderColor: Colors.light.backgroundGrey,
  },
  rowText: { flex: 1 },
  detail: { marginTop: 2, fontSize: 17, color: Colors.light.subtitle },
  reset: { minHeight: 48 },
  dedication: {
    marginTop: 40,
    fontSize: 17,
    textAlign: 'center',
    color: Colors.light.subtitle,
  },
  danger: { color: Colors.light.incorrect },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 16 },
  button: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
    borderRadius: 18,
    backgroundColor: Colors.light.backgroundGrey,
  },
  buttonText: { fontSize: 20 },
  dangerButton: { backgroundColor: Colors.light.incorrect },
  dangerButtonText: { color: '#fff' },
});
