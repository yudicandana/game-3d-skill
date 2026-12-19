// Edit this copy, then rebuild the offline HTML. Keep titles and callsigns short.
export const title = "Sunbreak"
export const series = "Alpine Air Rally"
export const names = ["Needle Run", "Lifeline", "Last Light"]
export const saveId = title.toLowerCase() + '.rally.v1'

export const paintScheme = {
  body: '#ff272a', shade: '#ae1022', trim: '#fff6df', outline: '#10243b', stripe: '#ffbf24',
  wingFront: '#d10919', wingHighlight: '#ff3926', wingBack: '#c80a20'
}

// Metres. The racer starts at [0,122,1700] facing -Z. Y is altitude above sea level.
export const course = [
  [0,122,1430], [0,122,1080], [-112,105,730], [-215,88,350],
  [-100,98,-40], [125,125,-450], [260,148,-820], [230,112,-1250],
  [80,94,-1640], [0,92,-2010]
]
export const gateRadius = 49
// [x,z]. Site elevations come from the terrain mesh.
export const dropSites = [[-390,600],[430,-680],[-162,-2866]]
