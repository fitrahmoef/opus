export const ANGKLUNG_NOTES = [
  { name: 'Do', frequency: 523.25 },
  { name: 'Re', frequency: 587.33 },
  { name: 'Mi', frequency: 659.25 },
  { name: 'Fa', frequency: 698.46 },
  { name: 'Sol', frequency: 783.99 },
  { name: 'La', frequency: 880 },
  { name: 'Si', frequency: 987.77 },
  { name: 'Do tinggi', frequency: 1046.5 },
]

const SHAKE_HZ = 11
const RING_SECONDS = 1.1

/** Dua tabung berjarak satu oktaf, dengan getar volume meniru goyangan tangan. */
export function playAngklungNote(context: AudioContext, frequency: number) {
  const now = context.currentTime
  const output = context.createGain()
  output.gain.setValueAtTime(0.0001, now)
  output.gain.exponentialRampToValueAtTime(0.25, now + 0.02)
  output.gain.exponentialRampToValueAtTime(0.0001, now + RING_SECONDS)

  const tremolo = context.createGain()
  tremolo.gain.value = 0.55
  const shake = context.createOscillator()
  const shakeDepth = context.createGain()
  shake.type = 'square'
  shake.frequency.value = SHAKE_HZ
  shakeDepth.gain.value = 0.45
  shake.connect(shakeDepth).connect(tremolo.gain)

  const tubes = [frequency, frequency / 2].map((tubeFrequency) => {
    const tube = context.createOscillator()
    tube.type = 'triangle'
    tube.frequency.value = tubeFrequency
    tube.connect(tremolo)
    return tube
  })
  tremolo.connect(output).connect(context.destination)

  for (const node of [shake, ...tubes]) {
    node.start(now)
    node.stop(now + RING_SECONDS)
  }
}
