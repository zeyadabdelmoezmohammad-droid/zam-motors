'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CheckIcon, LockIcon, UserIcon } from '@/components/icons';

export function AccountForm({ username }: { username: string }) {
  const router = useRouter();
  const [currentUsername, setCurrentUsername] = useState(username);
  const [name, setName] = useState(username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const passwordMismatch = newPassword.length > 0 && confirmPassword !== newPassword;
  const canSubmit =
    currentPassword.length > 0 &&
    name.trim().length >= 2 &&
    !passwordMismatch &&
    (name.trim() !== currentUsername || newPassword.length > 0);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setPending(true);
    try {
      const response = await fetch('/api/auth/account', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          username: name.trim(),
          newPassword,
        }),
      });

      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || 'تعذر حفظ البيانات، جرّب مرة أخرى');
        return;
      }

      setCurrentUsername(data.username as string);
      setName(data.username as string);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('تم تحديث بيانات الدخول بنجاح. استخدم البيانات الجديدة في المرة القادمة.');
      router.refresh();
    } catch {
      setError('تعذر الاتصال بالسيرفر، تأكد من اتصالك وأعد المحاولة');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="admin-card settings-card" style={{ marginTop: 20 }}>
      <div className="admin-card-head">
        <h2>بيانات الدخول للوحة التحكم</h2>
        <span className="muted-note">التعديل محمي بكلمة المرور الحالية</span>
      </div>

      <form className="settings-form" onSubmit={submit} style={{ padding: 20 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success">
            <CheckIcon size={17} />
            {success}
          </div>
        )}

        <div className="field">
          <label htmlFor="account-username">اسم المستخدم</label>
          <div className="input-with-icon">
            <UserIcon size={18} />
            <input
              id="account-username"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="username"
              required
              minLength={2}
              maxLength={40}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="account-current">كلمة المرور الحالية</label>
          <div className="input-with-icon">
            <LockIcon size={18} />
            <input
              id="account-current"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="مطلوبة لتأكيد أي تغيير"
              required
            />
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="account-new">كلمة المرور الجديدة</label>
            <div className="input-with-icon">
              <LockIcon size={18} />
              <input
                id="account-new"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="اتركها فارغة لعدم التغيير"
                minLength={6}
              />
            </div>
            <p className="field-hint">6 أحرف على الأقل.</p>
          </div>

          <div className="field">
            <label htmlFor="account-confirm">تأكيد كلمة المرور الجديدة</label>
            <div className="input-with-icon">
              <LockIcon size={18} />
              <input
                id="account-confirm"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="أعد كتابة كلمة المرور"
              />
            </div>
            {passwordMismatch && <p className="field-hint" style={{ color: 'var(--red)' }}>كلمتا المرور غير متطابقتين.</p>}
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={pending || !canSubmit}>
            <CheckIcon size={18} />
            {pending ? 'جارٍ الحفظ...' : 'حفظ بيانات الدخول'}
          </button>
        </div>
      </form>
    </div>
  );
}
