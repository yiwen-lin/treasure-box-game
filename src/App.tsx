import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './components/ui/button';
import AuthForm from './components/AuthForm';
import ScoreBoard from './components/ScoreBoard';
import { getCurrentUser, logout } from '@/lib/auth';
import { saveScore } from '@/lib/scores';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import keyCursor from './assets/key.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

export default function App() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);
  // 目前登入的使用者(初始讀 localStorage session,重整後維持登入)
  const [currentUser, setCurrentUser] = useState<string | null>(getCurrentUser());
  // 每次成功存分後遞增,作為 ScoreBoard 重讀 localStorage 的訊號
  const [scoreVersion, setScoreVersion] = useState(0);

  const initializeGame = () => {
    // Randomly assign treasure to one box
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    
    setBoxes(newBoxes);
    setScore(0);
    setGameEnded(false);
  };

  // Initialize game automatically when component mounts
  useEffect(() => {
    initializeGame();
  }, []);

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    setBoxes(prevBoxes => {
      const updatedBoxes = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          // 開箱時依內容播放音效：寶藏為一般開箱音，骷顱頭為邪惡笑聲
          const audio = new Audio(box.hasTreasure ? chestOpenSound : evilLaughSound);
          audio.play();
          const newScore = box.hasTreasure ? score + 100 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });
      
      // Check if treasure is found or all boxes are opened
      const treasureFound = updatedBoxes.some(box => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every(box => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);
      }
      
      return updatedBoxes;
    });
  };

  const resetGame = () => {
    initializeGame();
  };

  // 依最終分數判定遊戲結果，回傳顯示用的文字、emoji、顏色樣式與穩定的結果代碼 key
  const getResult = () => {
    if (score > 0) return { key: 'win' as const, label: '贏', emoji: '🎉', className: 'text-green-600' };
    if (score < 0) return { key: 'loss' as const, label: '輸', emoji: '💀', className: 'text-red-600' };
    return { key: 'tie' as const, label: '平手', emoji: '🤝', className: 'text-amber-700' };
  };

  // 遊戲結束且已登入時，把這局分數寫入 localStorage（每局只存一次），存完遞增 scoreVersion 觸發 ScoreBoard 重讀
  useEffect(() => {
    if (gameEnded && currentUser) {
      saveScore(currentUser, score, getResult().key);
      setScoreVersion((v) => v + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameEnded]);

  // 登出並回到登入畫面；input: 無；output: 無
  const handleLogout = () => {
    logout();
    setCurrentUser(null);
  };

  // 未登入時顯示登入/註冊畫面，登入後才進入遊戲
  if (!currentUser) {
    return <AuthForm onAuth={setCurrentUser} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      {/* 右上角：問候與登出 */}
      <div className="absolute top-4 right-4 flex items-center gap-3">
        <span className="text-amber-800">Hi, {currentUser}</span>
        <Button
          onClick={handleLogout}
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2"
        >
          登出
        </Button>
      </div>

      {/* 左上角：分數面板（最佳分 / 近期對局 / 本機排行榜），gameEnded 變動時重新讀取 */}
      <div className="absolute top-4 left-4">
        <ScoreBoard username={currentUser} refreshKey={scoreVersion} />
      </div>

      <div className="text-center mb-8">
        <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
        <p className="text-amber-800 mb-4">
          Click on the treasure chests to discover what's inside!
        </p>
        <p className="text-amber-700 text-sm">
          💰 Treasure: +$100 | 💀 Skeleton: -$50
        </p>
      </div>

      <div className="mb-8">
        <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
          <span className="text-amber-900">Current Score: </span>
          <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${score}
          </span>
        </div>
      </div>

      {/* 結果展示區：遊戲結束後依最終分數顯示 贏/平手/輸 */}
      <div className="mb-8 w-72 h-44 flex items-center justify-center rounded-lg border-2 border-amber-400 bg-amber-200/80 backdrop-blur-sm shadow-lg">
        {gameEnded ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="text-center"
          >
            <div className="text-5xl mb-2">{getResult().emoji}</div>
            <div className={`text-4xl ${getResult().className}`}>{getResult().label}</div>
          </motion.div>
        ) : (
          <span className="text-amber-700 text-lg">遊戲結果</span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {boxes.map((box) => (
              <motion.div
                key={box.id}
                className="flex flex-col items-center"
                // 未開啟的寶箱以 key.png 作為自訂游標，已開啟則用一般指標
                style={{
                  cursor: box.isOpen
                    ? 'default'
                    : `url(${keyCursor}) 16 16, pointer`,
                }}
                whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
                whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
                onClick={() => openBox(box.id)}
              >
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{ 
                    rotateY: box.isOpen ? 180 : 0,
                    scale: box.isOpen ? 1.1 : 1
                  }}
                  transition={{ 
                    duration: 0.6,
                    ease: "easeInOut"
                  }}
                  className="relative"
                >
                  <img
                    src={box.isOpen 
                      ? (box.hasTreasure ? treasureChest : skeletonChest)
                      : closedChest
                    }
                    alt={box.isOpen 
                      ? (box.hasTreasure ? "Treasure!" : "Skeleton!")
                      : "Treasure Chest"
                    }
                    className="w-48 h-48 object-contain drop-shadow-lg"
                  />
                  
                  {box.isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                      className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                    >
                      {box.hasTreasure ? (
                        <div className="text-2xl animate-bounce">✨💰✨</div>
                      ) : (
                        <div className="text-2xl animate-pulse">💀👻💀</div>
                      )}
                    </motion.div>
                  )}
                </motion.div>
                
                <div className="mt-4 text-center">
                  {box.isOpen ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4, duration: 0.3 }}
                      className={`text-lg p-2 rounded-lg ${
                        box.hasTreasure 
                          ? 'bg-green-100 text-green-800 border border-green-300' 
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      {box.hasTreasure ? '+$100' : '-$50'}
                    </motion.div>
                  ) : (
                    <div className="text-amber-700 p-2">
                      Click to open!
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
      </div>

      {gameEnded && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
                <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
                <p className="text-lg text-amber-800">
                  Final Score: <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${score}
                  </span>
                </p>
                <p className="text-sm text-amber-600 mt-2">
                  {boxes.some(box => box.isOpen && box.hasTreasure) 
                    ? 'Treasure found! Well done, treasure hunter! 🎉' 
                    : 'No treasure found this time! Better luck next time! 💀'}
                </p>
              </div>
              
              <Button 
                onClick={resetGame}
                className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
              >
                Play Again
              </Button>
            </motion.div>
          )}
    </div>
  );
}
