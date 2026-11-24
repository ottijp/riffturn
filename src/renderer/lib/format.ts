export const formatDuration = (value: number) => {
  const minutes = Math.floor(value / 60)
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, '0')
  return `${minutes}:${seconds}`
}

export const formatGainDb = (gainDb: number) => `${gainDb > 0 ? '+' : ''}${gainDb} dB`
