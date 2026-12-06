import fs from "node:fs/promises";

let input = await fs.readFile("./dist/06.input.txt", "utf-8");

// let input = `
// 7-8
// 6-9,8
// 1-4,6
// 5-7,6,2
// 9-2,4
// 3-1
// 8-3
// `

type Graph = Map<number, Set<number>>;

let lines = input.trim().split(/\n/);

let graph: Graph = new Map();

for (let line of lines) {
  let [left, right] = line.split("-");

  let id = parseInt(left, 10);
  let ids = new Set(right.split(",").map((x) => parseInt(x, 10)));

  graph.set(id, ids);
}

let betterGraph: Graph = new Map(graph);

for (let [leftId, ids] of graph) {
  for (let rightId of ids) {
    let set = betterGraph.get(rightId);
    if (set !== undefined) {
      set.add(leftId);
    } else {
      betterGraph.set(rightId, new Set([leftId]));
    }
  }
}

console.log(graph);
console.log(betterGraph);

let npoints = betterGraph.size;
let size = Math.sqrt(npoints);

console.log({ npoints, size });

// pick a corner (2 points) and walk to the middle
// a side has 3 points
// then pick another one, if you keep walking and find another corner
// you've picked the wrong one
//
// When I reach a corner I know direction needs to change 90deg

let corner = -1;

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

let map: Graph = new Map(betterGraph);

while (map.size !== 1) {
  let toRemove: number[] = [];

  for (let [id, ids] of map) {
    if (ids.size === 2) {
      // corner
      toRemove.push(id);
    } else if (ids.size === 3) {
      // side
      toRemove.push(id);
    }
  }

  for (let id of toRemove) {
    for (let [left, right] of map) {
      right.delete(id);
    }
  }

  for (let id of toRemove) {
    map.delete(id);
  }
}

console.log(map);
