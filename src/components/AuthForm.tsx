import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { loginUser, registerUser } from '@/lib/auth';

interface AuthFormProps {
  // 登入或註冊成功後回呼,帶入使用者名稱
  onAuth: (username: string) => void;
}

// 登入/註冊畫面;input: onAuth 回呼;output: 表單 UI,成功時呼叫 onAuth(username)。
export default function AuthForm({ onAuth }: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 送出表單,依目前 mode 呼叫登入或註冊;input: 表單 submit 事件;output: 無(成功觸發 onAuth)。
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const action = mode === 'login' ? loginUser : registerUser;
    const result = await action(username, password);
    setSubmitting(false);
    if (result.ok) {
      onAuth(username.trim());
    } else {
      setError(result.error ?? '發生未知錯誤');
    }
  };

  // 切換登入/註冊分頁時重置錯誤與密碼欄;input: 新 mode;output: 無。
  const switchMode = (next: string) => {
    setMode(next as 'login' | 'register');
    setError('');
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="w-96 border-2 border-amber-400 bg-amber-50/90 backdrop-blur-sm shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-amber-900">🏴‍☠️ Treasure Hunt</CardTitle>
            <CardDescription className="text-amber-700">
              登入或註冊以記錄你的遊戲分數
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={mode} onValueChange={switchMode}>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login">登入</TabsTrigger>
                <TabsTrigger value="register">註冊</TabsTrigger>
              </TabsList>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-amber-900">帳號</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="輸入帳號"
                    autoComplete="username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-amber-900">密碼</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="輸入密碼"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                >
                  {submitting ? '處理中…' : mode === 'login' ? '登入' : '註冊'}
                </Button>
              </form>

              {/* 兩個分頁共用同一表單,TabsContent 僅用於滿足元件結構 */}
              <TabsContent value="login" />
              <TabsContent value="register" />
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
