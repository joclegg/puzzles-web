export const HEX_RADIUS = 10

export const HEX_WIDTH = Math.sqrt(3) * HEX_RADIUS

export const HEX_POINTS = [30, 90, 150, 210, 270, 330]
  .map((degrees) => {
    const angle = (degrees * Math.PI) / 180
    return `${(HEX_RADIUS * Math.cos(angle)).toFixed(2)},${(HEX_RADIUS * Math.sin(angle)).toFixed(2)}`
  })
  .join(' ')
