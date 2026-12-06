import { useState, useEffect, useCallback } from 'react';
import { Linking, Platform } from 'react-native';
import { PermissionState } from '../types/media';
import { getLibraryPermissionStatus, requestLibraryPermissions } from '../services/mediaLibrary';

export function usePermissions() {
  const [status, setStatus] = useState<PermissionState>('undetermined');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkStatus = useCallback(async () => {
    setIsLoading(true);
    const current = await getLibraryPermissionStatus();
    setStatus(current);
    setIsLoading(false);
  }, []);

  const requestPermission = useCallback(async () => {
    setIsLoading(true);
    const updated = await requestLibraryPermissions();
    setStatus(updated);
    setIsLoading(false);
    return updated;
  }, []);

  const openSettings = useCallback(async () => {
    if (Platform.OS === 'ios') {
      await Linking.openURL('app-settings:');
    } else {
      await Linking.openSettings();
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkStatus();
  }, [checkStatus]);

  return {
    status,
    isLoading,
    checkStatus,
    requestPermission,
    openSettings,
  };
}
