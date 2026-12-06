let input = `
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`;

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

function move(point: Point, direction: Direction): Point {
  let [col, row] = point;
  let [dcol, drow] = directionDelta[direction];

  return [col + dcol, row + drow];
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

function buildSquare(startID: LightID, graph: Graph): PointMap {
  let map: PointMap = new Map();

  let queue: DirectedLight[] = [
    {
      lightID: startID,
      point: [0, 0],
      direction: Direction.South,
    },
  ];

  let visited = new Set();

  while (queue.length) {
    let { lightID, direction, point } = queue.shift()!;
    console.log({ lightID, direction, point });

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

const square = buildSquare(4, graph);

console.log(square);
