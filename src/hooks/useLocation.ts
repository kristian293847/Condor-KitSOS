import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { check, PERMISSIONS, request, RESULTS } from 'react-native-permissions';

export interface LocalLocationState {
  latitude: number | null;
  longitude: number | null;
  altitude: number | null;
  accuracy: number | null;
  permissionStatus: 'granted' | 'denied' | 'unknown';
  requestPermission: () => Promise<void>;
}

const LOCATION_PERMISSION =
  Platform.OS === 'android'
    ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
    : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

export function useLocation(): LocalLocationState {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [altitude, setAltitude] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<
    'granted' | 'denied' | 'unknown'
  >('unknown');

  const requestPermission = useCallback(async () => {
    try {
      const current = await check(LOCATION_PERMISSION);
      if (current === RESULTS.GRANTED) {
        setPermissionStatus('granted');
        return;
      }
      const result = await request(LOCATION_PERMISSION);
      setPermissionStatus(result === RESULTS.GRANTED ? 'granted' : 'denied');
    } catch {
      setPermissionStatus('denied');
    }
  }, []);

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  useEffect(() => {
    if (permissionStatus !== 'granted') {
      return;
    }

    const watchId = Geolocation.watchPosition(
      position => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setAltitude(position.coords.altitude);
        setAccuracy(position.coords.accuracy);
      },
      () => {
        // Sin señal GPS disponible en este momento
      },
      {
        enableHighAccuracy: true,
        distanceFilter: 1,
        interval: 3000,
        fastestInterval: 1500,
        forceRequestLocation: true,
      },
    );

    return () => {
      Geolocation.clearWatch(watchId);
    };
  }, [permissionStatus]);

  return {
    latitude,
    longitude,
    altitude,
    accuracy,
    permissionStatus,
    requestPermission,
  };
}
