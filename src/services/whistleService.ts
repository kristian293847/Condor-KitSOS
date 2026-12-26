import Sound from 'react-native-sound';

Sound.setCategory('Playback');

let whistleSound: Sound | null = null;

export function startEmergencyWhistle(): Promise<boolean> {
  return new Promise(resolve => {
    if (whistleSound) {
      whistleSound.setNumberOfLoops(-1);
      whistleSound.setVolume(1.0);
      whistleSound.play();
      resolve(true);
      return;
    }

    whistleSound = new Sound('sos_whistle.wav', Sound.MAIN_BUNDLE, error => {
      if (error || !whistleSound) {
        whistleSound = null;
        resolve(false);
        return;
      }
      whistleSound.setNumberOfLoops(-1);
      whistleSound.setVolume(1.0);
      whistleSound.play();
      resolve(true);
    });
  });
}

export function stopEmergencyWhistle(): void {
  if (whistleSound) {
    whistleSound.stop();
  }
}

export function releaseEmergencyWhistle(): void {
  if (whistleSound) {
    whistleSound.stop();
    whistleSound.release();
    whistleSound = null;
  }
}
