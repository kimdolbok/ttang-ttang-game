import React, { useState } from "react";

export default function App() {
  const boardSize = 12; // 12x12 판
  const teams = ["red", "yellow", "blue", "green"];

  // 시작점: 가운데에 네모, 두 칸씩 떨어지도록
  const center = Math.floor(boardSize / 2);
  const startPositions = {
    red: [center - 2, center - 2],
    yellow: [center - 2, center + 1],
    blue: [center + 1, center - 2],
    green: [center + 1, center + 1],
  };

  const [board, setBoard] = useState(() => initializeBoard(boardSize));
  const [currentTeam, setCurrentTeam] = useState("red");
  const [dice, setDice] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [rolled, setRolled] = useState(false);
  const [selectedStart, setSelectedStart] = useState(null);

  function initializeBoard(size) {
    const newBoard = Array.from({ length: size }, () => Array(size).fill(null));
    Object.entries(startPositions).forEach(([team, [r, c]]) => {
      newBoard[r][c] = team;
    });
    return newBoard;
  }

  function rollDice() {
    if (rolling || rolled) return;
    setRolling(true);
    setTimeout(() => {
      setDice(Math.ceil(Math.random() * 3)); // 1~3
      setRolled(true);
      setRolling(false);
      setSelectedStart(null);
    }, 1000);
  }

  // 팀 색깔이 아직 판 위에 남아있는지 확인
  function teamHasCells(team) {
    return board.some((row) => row.includes(team));
  }

  function handleCellClick(r, c) {
    if (!rolled || !dice) return;

    // 출발점 고르기
    if (!selectedStart) {
      // 자신의 색깔이 있으면 그 칸에서만 출발 가능
      if (teamHasCells(currentTeam)) {
        if (board[r][c] === currentTeam) {
          setSelectedStart([r, c]);
        }
      } else {
        // 자신의 색이 모두 덮여서 없으면 빈 칸 아무데나 가능
        if (board[r][c] === null) {
          setSelectedStart([r, c]);
        }
      }
      return;
    }

    // 출발점이 이미 선택된 경우
    const [sr, sc] = selectedStart;
    const dr = r - sr;
    const dc = c - sc;

    let dir = null;
    if (dr === -dice && dc === 0) dir = "up";
    if (dr === dice && dc === 0) dir = "down";
    if (dc === -dice && dr === 0) dir = "left";
    if (dc === dice && dr === 0) dir = "right";

    if (!dir) return; // 유효하지 않은 선택

    const newBoard = board.map((row) => [...row]);

    if (dir === "up") {
      for (let i = 1; i <= dice; i++) newBoard[sr - i][sc] = currentTeam;
    }
    if (dir === "down") {
      for (let i = 1; i <= dice; i++) newBoard[sr + i][sc] = currentTeam;
    }
    if (dir === "left") {
      for (let i = 1; i <= dice; i++) newBoard[sr][sc - i] = currentTeam;
    }
    if (dir === "right") {
      for (let i = 1; i <= dice; i++) newBoard[sr][sc + i] = currentTeam;
    }

    setBoard(newBoard);
    setRolled(false);
    setSelectedStart(null);
    const nextIndex = (teams.indexOf(currentTeam) + 1) % teams.length;
    setCurrentTeam(teams[nextIndex]);
  }

  // 점수 계산
  const scores = teams.map((team) => ({
    team,
    score: board.flat().filter((c) => c === team).length,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🎲 땅따먹기 게임</h1>
          <p className="text-gray-600">Territory Conquest Game</p>
        </div>

        <div className="flex items-center justify-center space-x-8 bg-white rounded-xl p-6 shadow-lg">
          <button
            onClick={rollDice}
            disabled={rolling || rolled}
            className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
              rolling || rolled
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg transform hover:scale-105'
            }`}
          >
            🎲 주사위 굴리기
          </button>

          <div
            className="relative bg-white border-2 border-gray-800 rounded-lg shadow-lg"
            style={{
              width: 100,
              height: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              transform: rolling ? "rotate(360deg)" : "none",
              transition: "transform 1s ease-in-out",
            }}
          >
            {dice ?? "?"}
          </div>

          <div className="text-lg">
            <span className="text-gray-600">🎲 주사위: </span>
            <span className="font-bold text-2xl">{dice ?? "-"}</span>
            <span className="text-gray-600"> → </span>
            <span 
              className="font-bold text-xl px-3 py-1 rounded-full text-white"
              style={{ backgroundColor: currentTeam }}
            >
              {currentTeam}
            </span>
            <span className="text-gray-600"> 팀 차례</span>
          </div>
        </div>

        {/* 점수판 */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">점수판</h2>
          <div className="grid grid-cols-4 gap-4">
            {scores.map((s) => (
              <div
                key={s.team}
                className="text-center py-3 px-4 rounded-lg shadow-md transition-transform hover:scale-105"
                style={{
                  backgroundColor: s.team,
                  color: "white",
                }}
              >
                <div className="font-bold text-lg capitalize">{s.team}</div>
                <div className="text-2xl font-bold">{s.score}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 게임판 */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">게임판</h2>
          <div className="flex justify-center">
            <div
              className="grid gap-1 p-4 bg-gray-100 rounded-lg"
              style={{
                gridTemplateColumns: `repeat(${boardSize}, 32px)`,
                gridTemplateRows: `repeat(${boardSize}, 32px)`,
              }}
            >
              {board.map((row, r) =>
                row.map((cell, c) => {
                  const isStart = Object.values(startPositions).some(
                    ([sr, sc]) => sr === r && sc === c
                  );
                  const isSelected =
                    selectedStart && selectedStart[0] === r && selectedStart[1] === c;
                  return (
                    <div
                      key={`${r}-${c}`}
                      onClick={() => handleCellClick(r, c)}
                      className={`transition-all duration-200 hover:scale-110 ${
                        isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                      }`}
                      style={{
                        width: 32,
                        height: 32,
                        border: isStart
                          ? "3px solid #333"
                          : "1px solid #ddd",
                        backgroundColor: cell ?? "white",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 12,
                        borderRadius: 4,
                        boxShadow: cell ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                      }}
                    >
                      {isStart && "⭐"}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* 게임 규칙 */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">게임 규칙</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p>• 주사위를 굴려 1-3의 숫자를 얻습니다</p>
              <p>• 자신의 색깔 칸에서 출발할 수 있습니다</p>
              <p>• 직선으로만 이동 가능합니다 (상하좌우)</p>
            </div>
            <div>
              <p>• 주사위 숫자만큼 연속으로 칸을 차지합니다</p>
              <p>• 다른 팀의 칸을 덮어쓸 수 있습니다</p>
              <p>• 가장 많은 칸을 차지한 팀이 승리합니다</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}