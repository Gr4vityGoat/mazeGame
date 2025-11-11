import { useState } from 'react'
import './App.css'
import React from 'react'
import Page from './Page.jsx'
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';

//function to create the initial maze map
function MazeMap(xLen, yLen) {
  const map = [];
  for (let i = 0; i < yLen; i++) {
    let row = [];
    for (let j = 0; j < xLen; j++) {
      row.push({ xVal: j, yVal: i, visited: false, walls: { top: true, right: true, bottom: true, left: true }, player: false, endpoint: false });
    }
    map.push(row);
  }
  return map;
}

// Function to dig a path in the maze
function digMap(map, x, y, endCondition) {
  //starting point
  map[0][0].visited = true;
  map[0][0].player = true; 
  //Endpoint 
  map[y - 1][x - 1].endpoint = true;

  // Directions: [dy, dx, wallFrom, wallTo]
  const directions = [
  [-1, 0, 'top', 'bottom'],
  [1, 0, 'bottom', 'top'],
  [0, -1, 'left', 'right'],
  [0, 1, 'right', 'left'],
  ];

  // Logic to dig a path in the maze below:
  
  function dfs(row, col) {
    //endpoint reached
    if (endCondition(map[row][col])) return true;
    
    // Shuffle directions for randomness
    const shuffled = directions.sort(() => Math.random() - 0.5);

    for (const [dy, dx, wallFrom, wallTo] of shuffled) {
      const newRow = row + dy;
      const newCol = col + dx;

      // Out of bounds check
      if (
        newRow < 0 || newRow >= y ||
        newCol < 0 || newCol >= x
      ) continue;

      // If already visited, skip
      if (map[newRow][newCol].visited) continue;

        // Remove walls between cells
        map[row][col].walls[wallFrom] = false;
        map[newRow][newCol].walls[wallTo] = false;

        map[newRow][newCol].visited = true;

        // Recursively dig from the new cell
      if (dfs(newRow, newCol)) return true;

      // If dead end, backtrack: reset visited and restore walls
      map[newRow][newCol].visited = false;
      map[row][col].walls[wallFrom] = true;
      map[newRow][newCol].walls[wallTo] = true;
      }
    
    return false;
  }
  dfs(0, 0);
  console.log(map);
}

function digOthers(map, x, y) {
  for (let i = 0; i < y; i++) {
    for (let j = 0; j < x; j++) {
      if (!map[i][j].visited) {
        // Find a random visited neighbor
        const directions = [
          [-1, 0, 'top', 'bottom'],
          [1, 0, 'bottom', 'top'],
          [0, -1, 'left', 'right'],
          [0, 1, 'right', 'left'],
        ];
        const neighbors = directions
          .map(([dy, dx, wallFrom, wallTo]) => ({
            ni: i + dy,
            nj: j + dx,
            wallFrom,
            wallTo
          }))
          .filter(({ ni, nj }) =>
            ni >= 0 && ni < y && nj >= 0 && nj < x && map[ni][nj].visited
          );
        if (neighbors.length > 0) {
          // Connect to a random visited neighbor
          const { ni, nj, wallFrom, wallTo } = neighbors[Math.floor(Math.random() * neighbors.length)];
          map[i][j].walls[wallFrom] = false;
          map[ni][nj].walls[wallTo] = false;
        }
        map[i][j].visited = true;
      }
    }
  }
}


//function to generate the maze
function HandleGenerateMaze({setMaze, navigate}) {
  const xLength = Number(document.querySelector('input[placeholder="X Length"]').value)
  const yLength = Number(document.querySelector('input[placeholder="Y Length"]').value)
  const maze = MazeMap(xLength, yLength)
  
  if (xLength && yLength) {
    MazeMap(xLength, yLength)
    digMap (maze, xLength, yLength, cell => cell.endpoint === true)
    digOthers(maze, xLength, yLength);
    setMaze(maze);
    navigate('/page');
  } else {
    alert('Please enter both X and Y lengths.')
  }
}

function Home ( { setMaze } ) {
    const navigate = useNavigate();
      return (
      <div>
        <h1>My maze game!!</h1>
        <p>X Value:</p>
        <div>
          <input type="number" placeholder="X Length" />
        </div>
        <p>Y Value(More than 16 will scroll):</p>
        <div>
            <input type="number" placeholder="Y Length" />
        </div>
        <p>Generate a maze with the above values</p>
        <div>
          <button onClick={() => HandleGenerateMaze({setMaze, navigate})}>Generate Maze</button>
        </div>
        <div className="maze-container"></div>  
      </div>
    )
}
//root ui
function App() {
  const [maze, setMaze] = useState(null);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home setMaze={setMaze}/> } />
        <Route path="/page" element={<Page maze={maze} /> } />
      </Routes>
    </Router>
  )
}

export default App
