import { playAngklungNote } from '@/lib/angklungSound'

// Lima nada berjarak hampir sama, mendekati laras slendro.
const SLENDRO = [220, 252.7, 290.3, 333.5, 383.1]
const MASTER_VOLUME = 0.5

/** Desir air dan bilah gamelan yang jarang, seluruhnya disintesis di peramban. */
export function createSoundscape() {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0
  master.connect(context.destination)

  const noise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1

  const water = context.createBufferSource()
  water.buffer = noise
  water.loop = true
  const softness = context.createBiquadFilter()
  softness.type = 'lowpass'
  softness.frequency.value = 420
  const waterVolume = context.createGain()
  waterVolume.gain.value = 0.09
  const swell = context.createOscillator()
  swell.frequency.value = 0.13
  const swellDepth = context.createGain()
  swellDepth.gain.value = 0.04
  swell.connect(swellDepth).connect(waterVolume.gain)
  water.connect(softness).connect(waterVolume).connect(master)
  water.start()
  swell.start()

  function strikeGamelan() {
    const now = context.currentTime
    const pitch = SLENDRO[Math.floor(Math.random() * SLENDRO.length)]
    for (const [ratio, volume] of [[1, 0.11], [2.76, 0.03], [0.5, 0.06]]) {
      const tone = context.createOscillator()
      const envelope = context.createGain()
      tone.frequency.value = pitch * ratio
      envelope.gain.setValueAtTime(0.0001, now)
      envelope.gain.exponentialRampToValueAtTime(volume, now + 0.02)
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 4.5)
      tone.connect(envelope).connect(master)
      tone.start(now)
      tone.stop(now + 4.6)
    }
  }
  const melody = setInterval(() => {
    if (master.gain.value > 0.01 && Math.random() > 0.35) strikeGamelan()
  }, 2600)

  let isEnabled = false

  return {
    setEnabled(enabled: boolean) {
      isEnabled = enabled
      if (enabled) void context.resume()
      master.gain.setTargetAtTime(enabled ? MASTER_VOLUME : 0, context.currentTime, 0.4)
    },
    playNote(frequency: number) {
      if (isEnabled) playAngklungNote(context, frequency)
    },
    dispose() {
      clearInterval(melody)
      void context.close()
    },
  }
}

export type Soundscape = ReturnType<typeof createSoundscape>
