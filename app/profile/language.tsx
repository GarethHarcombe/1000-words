import React from 'react';
import { LanguagePicker } from '@/components/profile/LanguagePicker';
import { ProfileScreen } from '@/components/profile/ProfileScreen';

export default function LanguageScreen() {
  return (
    <ProfileScreen title="Language" subtitle="I'm learning">
      <LanguagePicker />
    </ProfileScreen>
  );
}
