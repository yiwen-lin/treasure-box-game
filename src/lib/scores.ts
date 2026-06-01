// 分數記錄邏輯:存分數、查個人記錄/最佳分、產生本機排行榜。資料皆存於 localStorage。

const SCORES_KEY = 'treasure_scores';

export type GameResult = 'win' | 'tie' | 'loss';

export interface ScoreRecord {
  username: string;
  score: number;
  result: GameResult;
  playedAt: number;
}

export interface LeaderboardEntry {
  username: string;
  best: number;
}

// 讀取所有分數記錄;input: 無;output: ScoreRecord[](解析失敗回傳空陣列)。
function readScores(): ScoreRecord[] {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    return raw ? (JSON.parse(raw) as ScoreRecord[]) : [];
  } catch {
    return [];
  }
}

// 新增一筆對局記錄;input: username、score、result;output: 無。
export function saveScore(username: string, score: number, result: GameResult): void {
  const scores = readScores();
  scores.push({ username, score, result, playedAt: Date.now() });
  localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
}

// 取得某使用者的所有對局記錄;input: username;output: ScoreRecord[](時間新到舊)。
export function getUserScores(username: string): ScoreRecord[] {
  return readScores()
    .filter((s) => s.username === username)
    .sort((a, b) => b.playedAt - a.playedAt);
}

// 取得某使用者最佳分數;input: username;output: number(無記錄回傳 0)。
export function getUserBest(username: string): number {
  const scores = readScores().filter((s) => s.username === username);
  return scores.length ? Math.max(...scores.map((s) => s.score)) : 0;
}

// 產生本機排行榜;input: 無;output: LeaderboardEntry[](每位使用者最佳分,由高到低)。
export function getLeaderboard(): LeaderboardEntry[] {
  const bestByUser = new Map<string, number>();
  for (const s of readScores()) {
    const current = bestByUser.get(s.username);
    if (current === undefined || s.score > current) {
      bestByUser.set(s.username, s.score);
    }
  }
  return Array.from(bestByUser, ([username, best]) => ({ username, best })).sort(
    (a, b) => b.best - a.best,
  );
}
