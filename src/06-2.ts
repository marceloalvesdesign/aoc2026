// import fs from "node:fs/promises"
//
// let input = await fs.readFile("./dist/06.input.txt", "utf-8");

let input = `
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`

type Graph = Map<number, Set<number>>

let lines = input.trim().split(/\n/)

let graph: Graph = new Map();

for (let line of lines) {
  let [left, right] = line.split("-");

  let id = parseInt(left, 10);
  let ids = new Set(right.split(",").map(x => parseInt(x, 10)));

  graph.set(id, ids);
}


let betterGraph: Graph = new Map(graph);

for (let [leftId, ids] of graph) {
  for (let rightId of ids) {
    let set = betterGraph.get(rightId)
    if (set !== undefined) {
      set.add(leftId)
    } else {
      betterGraph.set(rightId, new Set([leftId]))
    }
  }
}


let npoints = betterGraph.size
let size = Math.sqrt(npoints)


// pick a corner (2 points) and walk to the middle
// a side has 3 points
// then pick another one, if you keep walking and find another corner
// you've picked the wrong one
//
// When I reach a corner I know direction needs to change 90deg

let corner = -1

for (let [id, set] of betterGraph.entries()) {
  if (set.size === 2) {
    corner = id;
    break;
  }
}

// For the example we pick 4 as [0, 0]
// and pick the first is going down, so 1 is [0, 1]


// concentric elimination
// eliminate all corners and sides
// until you only have one

let map: Graph = new Map(betterGraph)

let i = 0;

type LightID = number
type Point = [col: number, row: number]

const Direction = {
  North: "N",
  East: "E",
  South: "S",
  West: "W"
} as const

type Direction = typeof Direction[keyof typeof Direction]

let pointMap: Map<LightID, Point> = new Map();





function isCorner(xs: Set<number>) {
  return xs.size === 2;
}

function isSide(xs: Set<number>) {
  return xs.size === 3;
}

function counterClockwise(direction: Direction): Direction {
  switch (direction) {
    case Direction.North:
      return Direction.West;
    case Direction.East:
      return Direction.North;
    case Direction.South:
      return Direction.East;
    case Direction.West:
      return Direction.South;
  }
}



let direction: Direction = Direction.South;
let startID: LightID = 4;

pointMap.set(startID, [0, 0]);

let queue: LightID[] = [startID]
let visited = new Set()

while (queue.length) {
  let id = queue.shift()!
  visited.add(id);

  let next = map.get(id)!
  // pick one
  let nbor = Array.from(next)[0];

  if (visited.has(nbor)) {
    continue;
  }

  if (!isSide())

  let set = map.get(nbor)!
  
  if (isCorner(set)) {
    direction = counterClockwise(direction)
  } else if (isSide(set)) {
    
  }

}





// while (i < 1) {
//   let corners: number[] = [] 
//   let sides: number[] = []
//
//   for (let [id, ids] of map) {
//     if (isCorner(ids)) {
//       // corner
//       corners.push(id);
//     } else if (isSide(ids)) {
//       // side
//       sides.push(id);
//     }
//   }
//
//   // R
//   // [0, 0]
//   let origin = corners[0]
//   // [0, 1]
//   let right = [...map.get(origin)!][0]
//
//   let visited = new Set()
//   visited.add(origin);
//   visited.add(right);
//
//   let next = right;
//
//   while (next !== origin) {
//     let nbor = map.get(next)!
//
//     if (!visited.has(nbor)) {
//       if (isCorner(nbor) || isSide(nbor) ) {
//         next = nbor;
//       }
//     }
//
//
//   }
//
//
//   console.log(origin, next)
//
//
//
//
//   i++;
// }

console.log(map)

