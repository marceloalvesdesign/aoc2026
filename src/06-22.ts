import fs from "node:fs/promises"

let input = await fs.readFile("./dist/06.input.txt", "utf-8");

// let input = `
// 7-8
// 6-9,8
// 1-4,6
// 5-7,6,2
// 9-2,4
// 3-1
// 8-3
// `;

type LightID = number;
type Graph = Map<LightID, Set<LightID>>;

function parseGraph(str: string): Graph {
  let graph: Graph = new Map();
  let lines = str.trim().split(/\n/);

  for (let line of lines) {
    let [left, right] = line.split("-");
    let leftID = parseInt(left, 10);
    let rightIDs = right.split(",").map((r) => parseInt(r, 10));

    graph.set(leftID, new Set(rightIDs));
  }

  for (let [leftID, leftSet] of graph) {
    for (let rightID of leftSet) {
      let rightSet = graph.get(rightID);

      if (rightSet === undefined) {
        graph.set(rightID, new Set([leftID]));
      } else {
        rightSet.add(leftID);
      }
    }
  }

  return graph;
}

let graph = parseGraph(input);

const Direction = {
  North: "N",
  East: "E",
  South: "S",
  West: "W",
} as const;

type Direction = (typeof Direction)[keyof typeof Direction];

type Point = [col: number, row: number];
type PointMap = Map<LightID, Point>;

const directionDelta: Record<Direction, Point> = {
  [Direction.North]: [0, -1],
  [Direction.East]: [1, 0],
  [Direction.South]: [0, 1],
  [Direction.West]: [-1, 0],
} as const;

function move(point: Point, direction: Direction, amount = 1): Point {
  let [col, row] = point;
  let [dcol, drow] = directionDelta[direction];

  return [col + (dcol * amount), row + (drow * amount)];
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

function isCorner(lightID: LightID, graph: Graph) {
  let set = graph.get(lightID)!;
  return set.size === 2;
}

function isSide(lightID: LightID, graph: Graph) {
  let set = graph.get(lightID)!;
  return set.size === 3;
}

type DirectedLight = {
  lightID: LightID;
  point: Point;
  direction: Direction;
};

function buildSquare(startID: LightID, startPoint: Point, graph: Graph): PointMap {
  let map: PointMap = new Map();

  let queue: DirectedLight[] = [
    {
      lightID: startID,
      point: startPoint,
      direction: Direction.South,
    },
  ];

  let visited = new Set();

  while (queue.length) {
    let { lightID, direction, point } = queue.shift()!;
    map.set(lightID, point);
    visited.add(lightID);

    let nextLightIDs = graph.get(lightID)!;

    // Pick only one per round.
    for (let nextLightID of nextLightIDs) {
      if (visited.has(nextLightID)) {
        continue;
      }

      if (isCorner(nextLightID, graph)) {
        let newDirection = counterClockwise(direction);
        let newPoint = move(point, direction);
        queue.push({
          lightID: nextLightID,
          point: newPoint,
          direction: newDirection,
        });

        break;
      } else if (isSide(nextLightID, graph)) {
        let newPoint = move(point, direction);

        queue.push({
          lightID: nextLightID,
          point: newPoint,
          direction: direction,
        });
        break;
      }
    }
  }

  return map;
}

function areEqual(a: Point, b: Point): boolean {
  let [acol, arow] = a;
  let [bcol, brow] = b;

  return acol === bcol && arow === brow;
}


function getNextLightID(startLightID: LightID, pointMap: PointMap, graph: Graph) {
  let point = pointMap.get(startLightID)!;
  let nborEast: Point = move(point, Direction.East);
  let nborSouth: Point = move(point, Direction.South);

  let nborLightIDs: Set<LightID> = new Set(); 

  for (let [id, p] of pointMap) {
    if (areEqual(p, nborEast) || areEqual(p, nborSouth)) {
      nborLightIDs.add(id)
    }
  }

  for (let [id, set] of graph) {
    if (set.size === 4 && set.intersection(nborLightIDs).size === 2) {
      return id;
    }
  }

  throw new Error("unreachable");
}

// what has size 4 and is connected to:
// - [0, 1] (1)
// - [1, 0] (9)

let i = 0;



let corners = []

for (let [id] of graph) {
  if (isCorner(id, graph)) {
    //startLightID = id;
    corners.push(id);
  }
}

let startLightID: LightID = corners[3]!;
let startPoint: Point = [0, 0];

let point = startPoint;
let lightID = startLightID;

let graphCopy = new Map(graph)

let xs: Map<number, PointMap> = new Map()

let idlen = graph.size
let size = Math.sqrt(idlen)

while (i < size) {
  // let lightId
  point = move(move(point, Direction.East, i), Direction.South, i);
  let pointMap = buildSquare(lightID, point, graphCopy);
  xs.set(i, pointMap);

  if (pointMap.size === 1) {
    break;
  }

  lightID = getNextLightID(lightID, pointMap, graph);

  // remove all from inner
  for (const [id] of pointMap) {
    for (let [gid, set] of graphCopy) {
      set.delete(id);

      if (id === gid) {
        graphCopy.delete(id);
      }
    }
  }

  i++;
}

console.log(xs)


// const pointMap = buildSquare(startLightID, startPoint, graph);
// // what has size 4 and is connected to:
// // - [0, 1] (1)
// // - [1, 0] (9)
//
// console.log(pointMap);
//
// let nextLightID = getNextLightID(startLightID, pointMap, graph);
// const pointMap2 = buildSquare(nextLightID, [1, 1], graph);

