import { useEffect, useRef, useState } from 'react';
import {
  magnetometer,
  SensorTypes,
  setUpdateIntervalForType,
} from 'react-native-sensors';

export interface CompassReading {
  heading: number;
  cardinal: string;
  available: boolean;
}

const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function headingToCardinal(deg: number): string {
  return CARDINALS[Math.round(deg / 45) % 8];
}

export function useCompass(): CompassReading {
  const [heading, setHeading] = useState<number>(0);
  const [available, setAvailable] = useState<boolean>(true);
  const smoothedRef = useRef<number>(0);

  useEffect(() => {
    try {
      setUpdateIntervalForType(SensorTypes.magnetometer, 120);
    } catch {
      setAvailable(false);
      return;
    }

    const subscription = magnetometer.subscribe({
      next: ({ x, y }) => {
        let angle = Math.atan2(y, x) * (180 / Math.PI);
        angle = (angle - 90 + 360) % 360;

        // Suavizado circular para evitar saltos en 0°/360°
        const prev = smoothedRef.current;
        let diff = angle - prev;
        if (diff > 180) {
          diff -= 360;
        }
        if (diff < -180) {
          diff += 360;
        }
        const nextHeading = (prev + diff * 0.25 + 360) % 360;
        smoothedRef.current = nextHeading;
        setHeading(Math.round(nextHeading));
        setAvailable(true);
      },
      error: () => {
        setAvailable(false);
      },
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    heading,
    cardinal: headingToCardinal(heading),
    available,
  };
}
