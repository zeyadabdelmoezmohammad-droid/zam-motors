'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LockIcon, UserIcon } from '@/components/icons';

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error || 'تعذر تسجيل الدخول، جرّب مرة أخرى');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('تعذر الاتصال بالسيرفر، تأكد من اتصالك وأعد المحاولة');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <img src="/logo.png" alt="Z@M MOTORS" />
          <h1>لوحة التحكم</h1>
          <p>معرض سيارات مستعملة</p>
        </div>

        <form className="login-form" onSubmit={submit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field">
            <label htmlFor="username">اسم المستخدم</label>
            <div className="input-with-icon">
              <UserIcon size={18} />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                required
                autoFocus
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">كلمة المرور</label>
            <div className="input-with-icon">
              <LockIcon size={18} />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={pending}>
            {pending ? 'جارٍ الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>

        <a href="/" className="login-back">
          ← العودة إلى الموقع
        </a>
      </div>
    </div>
  );
}
