/** Sons synthétisés : aucun fichier à télécharger. */
let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null

function click(volume: number, frequency: number, length: number) {
  if (volume <= 0) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') { void ctx.resume(); return }
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const source = new AudioBufferSourceNode(ctx, { buffer: noise })
  const filter = new BiquadFilterNode(ctx, { type: 'bandpass', frequency, Q: 4 })
  const gain = new GainNode(ctx, { gain: (volume / 100) * 0.5 })
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length)
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start()
  source.stop(ctx.currentTime + length)
}

export const tick = (volume: number) => click(volume, 3200, 0.03)
export const flap = (volume: number) => click(volume * 0.6, 1400 + Math.random() * 900, 0.025)
/** À appeler dans un geste utilisateur : les navigateurs bloquent l'audio avant. */
export const unlock = () => { ctx ??= new AudioContext(); void ctx.resume() }
