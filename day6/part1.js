const fs = require("fs");

const data = fs.readFileSync(process.argv[2], "ascii")
    .split("\n")
    .map(s => s.split("-"))
    .map(([id, list]) => [parseInt(id), list.split(",").map(Number)])

const map = {};
const connect = (x, y) => {
    if(!map[x])
        map[x] = [];
    if(!map[y])
        map[y] = [];
    map[x].push(y);
    map[y].push(x);
}

for(const [id, list] of data) {
    for(const x of list) {
        connect(id, x);
    }    
}

// tiles on corners only have two connections
// middle tiles on borders only have three connections
const border_cells = new Set();
const corner_cells = [];
for(const id in map) {
    if(map[id].length == 2 || map[id].length == 3) {
        if(map[id].length == 2)
            corner_cells.push(Number(id));
        border_cells.add(Number(id));
    }
}

// go around the border and solve
const border = [];
const first = corner_cells[0];
border.push(first);
border_cells.delete(first);

while(true) {

    // what does the last cell connect to? accept only midborder or corner cells, and exclude the second to last cell
    const connects = map[border[border.length - 1]].filter(id => border_cells.has(id) && id != border[border.length - 2]);

    if(connects.length == 0) break;

    border.push(connects[0]);
    border_cells.delete(connects[0]);

}

// solve the grid
const L = border.length/4 + 1;
const grid = new Array(L);
for(let r = 0; r < grid.length; r++)
    grid[r] = new Array(L).fill(null);

let r = 0, c = 0;
let dirstack = [[1,0],[0,1],[-1,0],[0,-1]];
for(let i = 0; i < border.length; i++) {
    grid[r][c] = border[i];
    let dir = dirstack[0];
    if(r+dir[0] == L || r+dir[0]<0 || c+dir[1] == L || c+dir[1]<0) {
        dirstack.shift();
        dir = dirstack [0];
    }
    r += dir[0];
    c += dir[1];
}

// scan through the grid, and solve every unknown one
let r_2026 = null, c_2026 = null;
for(let r = 0; r < grid.length; r++) {
    for(let c = 0; c < grid[r].length; c++) {

        if(grid[r][c] != null)
            continue;

        const N = grid[r-1][c];
        const W = grid[r][c-1];
        const NW = grid[r-1][c-1];

        const c1 = map[N];
        const c2 = map[W];
        const candidates = c1.filter(s => c2.includes(s) && s != NW);
        if(candidates.length != 1) {
            break;
        }

        grid[r][c] = candidates[0];

        if(grid[r][c] == 2026) {
            r_2026 = r;
            c_2026 = c;
        }

    }
}

// try every rotation/flip of the grid
// this is done in an extremely stupid way
for(const mirr1 of [true, false]) {
    for(const mirr2 of [true, false]) {
        for(const mirr3 of [true, false]) {

            const get = (r,c) => {
                
                if(mirr1)
                    r = (L-1)-r;
                
                if(mirr2)
                    c = (L-1)-c;
                
                if(mirr3)
                    [r,c] = [c,r];

                if(!grid[r]) {
                    return null;
                }
                return grid[r][c];
                
            };

            // find position of id 1 in the transformed coords
            let r_1 = null, c_1 = null;
            for(let r=0; r<grid.length; r++) {
                for(let c =0; c<grid[r].length; c++) {
                    if(get(r,c) == 1) {
                        r_1 = r;
                        c_1 = c;
                    }
                }
            }

            // translate coords so 47,30 -> r_1, c_1
            r_1 -= 47;
            c_1 -= 30;
            if(get(29 + r_1, 59 + c_1) == 2 && get(56 + r_1, 35 + c_1) == 3) {
                for(let r=0; r<grid.length; r++) {
                    for(let c =0; c<grid[r].length; c++) {
                        if(get(r,c) == 2026) {
                            console.log(r - r_1, c - c_1);
                        }
                    }
                }
            }

        }
    }
}