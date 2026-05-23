import { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import * as Location from 'expo-location';
import { Alert, Linking } from 'react-native';

interface UserLocation {
  latitude: number;
  longitude: number;
}

interface LocationContextType {
  userLocation: UserLocation | null;
  permissionStatus: Location.PermissionStatus | null;
  isLoading: boolean;
  requestPermission: () => Promise<void>;
  refreshLocation: () => Promise<void>;
}

const LocationCtx = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getCurrentLocation = useCallback(async () => {
    setIsLoading(true);
    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setUserLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch {
      // Silently fail
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setPermissionStatus(status);

    if (status === 'granted') {
      await getCurrentLocation();
    } else if (status === 'denied') {
      Alert.alert(
        'Localização necessária',
        'Para ver hotéis nas proximidades, precisamos de acesso à sua localização. Ative nas definições.',
        [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Abrir Definições', onPress: () => Linking.openSettings() },
        ]
      );
    }
  }, [getCurrentLocation]);

  const refreshLocation = useCallback(async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status === 'granted') {
      await getCurrentLocation();
    } else {
      await requestPermission();
    }
  }, [getCurrentLocation, requestPermission]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      setPermissionStatus(status);
      if (status === 'granted') {
        await getCurrentLocation();
      }
    })();
  }, [getCurrentLocation]);

  const value = useMemo(
    () => ({
      userLocation,
      permissionStatus,
      isLoading,
      requestPermission,
      refreshLocation,
    }),
    [userLocation, permissionStatus, isLoading, requestPermission, refreshLocation]
  );

  return (
    <LocationCtx.Provider value={value}>
      {children}
    </LocationCtx.Provider>
  );
}

export function useUserLocation() {
  const context = useContext(LocationCtx);
  if (context === undefined) {
    throw new Error('useUserLocation must be used within a LocationProvider');
  }
  return context;
}