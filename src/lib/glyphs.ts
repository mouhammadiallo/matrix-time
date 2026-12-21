/** Police 5×7 : un octet hexadécimal par rangée, bit de poids fort à gauche. */
const HEX: Record<string, string> = {
  ' ': '00000000000000', ':': '00040400040400',
  '0': '0e11111111110e', '1': '040c040404040e', '2': '0e11010204081f', '3': '1e01010e01011e',
  '4': '02060a121f0202', '5': '1f10101e01011e', '6': '0e10101e11110e', '7': '1f010204080808',
  '8': '0e11110e11110e', '9': '0e11110f01010e',
  A: '0e11111f111111', B: '1e11111e11111e', C: '0e11101010110e', D: '1e11111111111e',
  E: '1f10101e10101f', F: '1f10101e101010', G: '0e11101711110e', H: '1111111f111111',
  I: '0e04040404040e', J: '0702020212120c', K: '11121418141211', L: '1010101010101f',
  M: '111b1511111111', N: '11191513111111', O: '0e11111111110e', P: '1e11111e101010',
  Q: '0e11111115120d', R: '1e11111e141211', S: '0e11100e01110e', T: '1f040404040404',
  U: '1111111111110e', V: '111111110a0a04', W: '11111115151b11', X: '110a0a040a0a11',
  Y: '11110a04040404', Z: '1f01020408101f',
}

export const GLYPHS: Record<string, number[]> = Object.fromEntries(
  Object.entries(HEX).map(([char, hex]) => [char, hex.match(/../g)!.map((b) => parseInt(b, 16))]),
)

export const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
