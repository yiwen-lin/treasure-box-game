import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { getLeaderboard, getUserBest, getUserScores, type GameResult } from '@/lib/scores';

interface ScoreBoardProps {
  // 目前登入的使用者名稱
  username: string;
  // 任意會變動的值;改變時觸發重新讀取(例如每局結束的 gameEnded)
  refreshKey: unknown;
}

// 結果代碼對應顯示用的中文與 emoji;input: GameResult;output: 顯示字串。
const RESULT_LABEL: Record<GameResult, string> = {
  win: '🎉 贏',
  tie: '🤝 平手',
  loss: '💀 輸',
};

// 把 timestamp 格式化為簡短時間字串;input: ms timestamp;output: 本地化字串。
function formatTime(ts: number): string {
  return new Date(ts).toLocaleString('zh-TW', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// 分數面板:顯示個人最佳分、近期對局記錄與本機排行榜;input: username、refreshKey;output: 面板 UI。
export default function ScoreBoard({ username, refreshKey }: ScoreBoardProps) {
  // refreshKey 變動時重算,確保每局結束後資料即時更新
  const { best, history, leaderboard } = useMemo(
    () => ({
      best: getUserBest(username),
      history: getUserScores(username).slice(0, 5),
      leaderboard: getLeaderboard().slice(0, 5),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [username, refreshKey],
  );

  return (
    <Card className="w-72 border-2 border-amber-400 bg-amber-50/90 backdrop-blur-sm shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg text-amber-900">
          🏆 最佳分數:<span className="text-green-600">${best}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-amber-800 mb-1">近期對局</p>
          {history.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="h-8">結果</TableHead>
                  <TableHead className="h-8">分數</TableHead>
                  <TableHead className="h-8">時間</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((r) => (
                  <TableRow key={r.playedAt}>
                    <TableCell className="py-1">{RESULT_LABEL[r.result]}</TableCell>
                    <TableCell className="py-1">${r.score}</TableCell>
                    <TableCell className="py-1 text-xs text-amber-600">
                      {formatTime(r.playedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-xs text-amber-600">尚無記錄,開始玩一局吧!</p>
          )}
        </div>

        <div>
          <p className="text-sm text-amber-800 mb-1">本機排行榜</p>
          <Table>
            <TableBody>
              {leaderboard.map((entry, i) => (
                <TableRow key={entry.username}>
                  <TableCell className="py-1 w-8">{i + 1}.</TableCell>
                  <TableCell
                    className={`py-1 ${entry.username === username ? 'text-amber-900' : ''}`}
                  >
                    {entry.username}
                  </TableCell>
                  <TableCell className="py-1 text-right text-green-600">${entry.best}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
