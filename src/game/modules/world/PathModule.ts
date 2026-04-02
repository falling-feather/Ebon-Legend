export type Direction = 'up' | 'down' | 'left' | 'right'

export function moveOnGrid(args: {
  x: number
  y: number
  dir: Direction
  size: number
}): { x: number; y: number } {
  const { x, y, dir, size } = args

  switch (dir) {
    case 'up':
      return { x, y: Math.max(0, y - 1) }
    case 'down':
      return { x, y: Math.min(size - 1, y + 1) }
    case 'left':
      return { x: Math.max(0, x - 1), y }
    case 'right':
      return { x: Math.min(size - 1, x + 1), y }
  }
}

