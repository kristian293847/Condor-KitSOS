import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Torch from 'react-native-torch';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';

// Patrón internacional SOS en milisegundos: [encendido, apagado, ...]
const SOS_SEQUENCE_MS: Array<{ on: boolean; duration: number }> = [
  // S (...)
  { on: true, duration: 200 },
  { on: false, duration: 200 },
  { on: true, duration: 200 },
  { on: false, duration: 200 },
  { on: true, duration: 200 },
  { on: false, duration: 600 },
  // O (---)
  { on: true, duration: 600 },
  { on: false, duration: 200 },
  { on: true, duration: 600 },
  { on: false, duration: 200 },
  { on: true, duration: 600 },
  { on: false, duration: 600 },
  // S (...)
  { on: true, duration: 200 },
  { on: false, duration: 200 },
  { on: true, duration: 200 },
  { on: false, duration: 200 },
  { on: true, duration: 200 },
  { on: false, duration: 1400 },
];

export function useMorseTorch() {
  const [torchOn, setTorchOn] = useState(false);
  const [morseActive, setMorseActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const morseRunningRef = useRef(false);

  const safeSwitch = useCallback((state: boolean) => {
    try {
      Torch.switchState(state);
    } catch {
      // Flash LED no disponible en emulador
    }
  }, []);

  const ensureCameraPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true;
    }
    try {
      const res = await request(PERMISSIONS.ANDROID.CAMERA);
      return res === RESULTS.GRANTED;
    } catch {
      return false;
    }
  }, []);

  const stopMorse = useCallback(() => {
    morseRunningRef.current = false;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setMorseActive(false);
    safeSwitch(false);
  }, [safeSwitch]);

  const toggleTorch = useCallback(async () => {
    stopMorse();
    if (torchOn) {
      safeSwitch(false);
      setTorchOn(false);
      return;
    }
    const granted = await ensureCameraPermission();
    if (!granted) {
      return;
    }
    safeSwitch(true);
    setTorchOn(true);
  }, [ensureCameraPermission, safeSwitch, stopMorse, torchOn]);

  const toggleMorse = useCallback(async () => {
    if (morseActive) {
      stopMorse();
      return;
    }
    const granted = await ensureCameraPermission();
    if (!granted) {
      return;
    }
    setTorchOn(false);
    setMorseActive(true);
    morseRunningRef.current = true;

    let stepIndex = 0;
    const runStep = () => {
      if (!morseRunningRef.current) {
        return;
      }
      const step = SOS_SEQUENCE_MS[stepIndex % SOS_SEQUENCE_MS.length];
      safeSwitch(step.on);
      stepIndex += 1;
      timerRef.current = setTimeout(runStep, step.duration);
    };

    runStep();
  }, [ensureCameraPermission, morseActive, safeSwitch, stopMorse]);

  useEffect(() => {
    return () => {
      morseRunningRef.current = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      safeSwitch(false);
    };
  }, [safeSwitch]);

  return {
    torchOn,
    morseActive,
    toggleTorch,
    toggleMorse,
  };
}
