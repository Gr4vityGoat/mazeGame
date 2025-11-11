import React, {useEffect, useState} from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';

function Page({ maze }) {
  //Player Position
  const findPlayer = () => {
    if (!maze) return { x: 0, y: 0 };
    for (let i = 0; i < maze.length; i++) {
      for (let j = 0; j < maze[i].length; j++) {
        if (maze[i][j].player) {
          return { x: j, y: i };
        }
      }
    }
    return { x: 0, y: 0 };
  };
  const [playerPosition, setPlayerPosition] = useState(findPlayer());

  //Arrow Key Handler
  useEffect(() => {
    function handleKeyDown(e) {
      const { x, y } = playerPosition;
      let newX = x, newY = y;
      const cell = maze[y][x];

      if (e.key === 'ArrowUp' && !cell.walls.top && y > 0) newY--;
      if (e.key === 'ArrowDown' && !cell.walls.bottom && y < maze.length - 1) newY++;
      if (e.key === 'ArrowLeft' && !cell.walls.left && x > 0) newX--;
      if (e.key === 'ArrowRight' && !cell.walls.right && x < maze[0].length - 1) newX++;

      if (newY !== y || newX !== x) {
        setPlayerPosition({ x: newX, y: newY });
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPosition, maze]);

  function getCellBorder(walls) {
    return {
      borderTop: walls.top ? '2px solid #333' : '1px solid #ccc',
      borderRight: walls.right ? '2px solid #333' : '1px solid #ccc',
      borderBottom: walls.bottom ? '2px solid #333' : '1px solid #ccc',
      borderLeft: walls.left ? '2px solid #333' : '1px solid #ccc',
    };
  }

  // Unlimited line-of-sight logic
  function getVisibleCells() {
    const visible = new Set();
    const { x, y } = playerPosition;
    visible.add(`${y},${x}`);

    // Directions: [dy, dx, wallFrom]
    const directions = [
      [-1, 0, 'top'],
      [1, 0, 'bottom'],
      [0, -1, 'left'],
      [0, 1, 'right'],
    ];

    for (const [dy, dx, wallFrom] of directions) {
      let curY = y;
      let curX = x;
      while (true) {
        const nextY = curY + dy;
        const nextX = curX + dx;
        if (
          nextY < 0 || nextY >= maze.length ||
          nextX < 0 || nextX >= maze[0].length
        ) break;

        const curCell = maze[curY][curX];
        if (curCell.walls[wallFrom]) break; // Stop at wall

        visible.add(`${nextY},${nextX}`);
        curY = nextY;
        curX = nextX;
      }
    }

    return visible;
  }

  const visibleCells = getVisibleCells();

  // FIX: Conditional return before main render
  if (!maze) return <div>No maze data.</div>;

  const navigate = useNavigate();

  return (
    <div>
      <h2>Your Maze</h2>
      <table className="maze-center" style={{ borderCollapse: 'collapse' }}>
        <tbody>
          {maze.map((row, rowIdx) => (
            <tr key={rowIdx}>
              {row.map((cell, colIdx) => {
                const coord = `${rowIdx},${colIdx}`;
                let bg = '#fff';
                let borders = {
                  borderTop: '1px solid #fff',
                  borderRight: '1px solid #fff',
                  borderBottom: '1px solid #fff',
                  borderLeft: '1px solid #fff',
                };
                if (visibleCells.has(coord)) {
                  borders = getCellBorder(cell.walls);
                  if (playerPosition.y === rowIdx && playerPosition.x === colIdx) bg = 'red';
                  if (cell.endpoint) bg = 'green';
                }
                return (
                  <td
                    key={colIdx}
                    style={{
                      width: 20,
                      height: 20,
                      background: bg,
                      ...borders
                    }}></td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <button onClick={() => navigate(-1)}>Return to Last Page</button>
      </div>
    </div>
  );
}

export default Page;