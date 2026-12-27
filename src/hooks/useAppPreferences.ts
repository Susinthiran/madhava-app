import { useState } from 'react';

import { getPreferences, updatePreferences } from '@/services/storage/preferencesStore';
import type { AppPreferences } from '@/types/domain';

export function useAppPreferences() {
  const [preferences, setPreferences] = useState<AppPreferences>(() => getPreferences());

  const patchPreferences = (partial: Partial<AppPreferences>) => {
    const next = updatePreferences(partial);
    setPreferences(next);
  };

  return {
    preferences,
    patchPreferences,
  };
}
