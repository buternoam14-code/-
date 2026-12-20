import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  User,
} from 'firebase/auth';
import { Eye, EyeOff, Lock, Mail, User as UserIcon } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import authRoadBg from '../assets/images/auth_road_bg_1797682430612.jpg';

interface AuthScreenProps {
  onAuthSuccess: (user: User) => void;
  backgroundUrl?: string;
}

function getHebrewAuthError(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'כתובת האימייל לא תקינה.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'אימייל או סיסמה שגויים.';
    case 'auth/email-already-in-use':
      return 'כבר קיים חשבון עם האימייל הזה.';
    case 'auth/weak-password':
      return 'הסיסמה חייבת להכיל לפחות 6 תווים.';
    case 'auth/popup-closed-by-user':
      return 'חלון ההתחברות עם Google נסגר.';
    case 'auth/popup-blocked':
      return 'הדפדפן חסם את חלון ההתחברות. אפשר חלונות קופצים ונסה שוב.';
    case 'auth/operation-not-allowed':
      return 'שיטת ההתחברות הזו לא הופעלה עדיין במסוף Firebase.';
    case 'auth/too-many-requests':
      return 'יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.';
    default:
      return 'אירעה שגיאה בהתחברות. נסה שוב.';
  }
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onAuthSuccess,
  backgroundUrl = authRoadBg,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const isSignup = mode === 'signup';

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
    setInfo(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim() || !password) {
      setError('נא למלא אימייל וסיסמה.');
      return;
    }

    if (isSignup) {
      if (!username.trim()) {
        setError('נא להזין שם משתמש.');
        return;
      }
      if (password.length < 6) {
        setError('הסיסמה חייבת להכיל לפחות 6 תווים.');
        return;
      }
      if (password !== confirmPassword) {
        setError('הסיסמאות אינן תואמות.');
        return;
      }
    }

    setLoading(true);
    try {
      if (isSignup) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: username.trim().slice(0, 64) });
        sendEmailVerification(cred.user).catch(() => {});
        onAuthSuccess(cred.user);
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        onAuthSuccess(cred.user);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(getHebrewAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      onAuthSuccess(cred.user);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(getHebrewAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('הזן קודם את האימייל שלך כדי לאפס סיסמה.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo('שלחנו אליך קישור לאיפוס סיסמה באימייל.');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(getHebrewAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#1e1b2e] select-none sm:p-3"
    >
      {/* Subtle dusk backdrop behind portrait frame on wide desktop screens */}
      <img
        src={backgroundUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none hidden h-full w-full scale-110 object-cover opacity-35 blur-2xl sm:fixed sm:inset-0 sm:block"
      />

      {/* Centered mobile portrait frame matching the game viewport */}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden px-5 sm:h-[min(100%,calc(100dvh-24px))] sm:max-w-[calc((100dvh-24px)*423/758)] sm:w-auto sm:aspect-[423/758] sm:rounded-[26px] sm:shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:ring-1 sm:ring-white/15">
        <img
          src={backgroundUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Frosted white Login / Signup card matching mockup */}
        <div className="relative z-10 mt-14 w-full max-w-[336px] rounded-[28px] bg-white/93 px-6 py-7 text-slate-900 shadow-[0_22px_54px_rgba(15,23,42,0.38)] backdrop-blur-md">
          <div className="mb-5 text-center">
            <h1 className="font-display text-[32px] font-black leading-tight tracking-tight text-slate-900">
              ריצת איילון
            </h1>
            <p className="mt-1 text-[14px] font-medium text-slate-500">
              {isSignup ? 'צור חשבון חדש' : 'התחבר לשמירת השיא והסקינים'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {isSignup && (
              <div className="relative">
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                  <UserIcon className="h-[19px] w-[19px]" strokeWidth={1.85} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="שם משתמש"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  maxLength={64}
                  className="w-full rounded-xl border border-slate-300 bg-slate-100/90 py-3 pr-11 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div className="relative">
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                <Mail className="h-[19px] w-[19px]" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <input
                type="email"
                placeholder="אימייל"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 bg-slate-100/90 py-3 pr-11 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                <Lock className="h-[19px] w-[19px]" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="סיסמה"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                className="w-full rounded-xl border border-slate-300 bg-slate-100/90 py-3 pr-11 pl-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="הצג או הסתר סיסמה"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-[19px] w-[19px]" strokeWidth={1.85} />
                ) : (
                  <Eye className="h-[19px] w-[19px]" strokeWidth={1.85} />
                )}
              </button>
            </div>

            {isSignup && (
              <div className="relative">
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                  <Lock className="h-[19px] w-[19px]" strokeWidth={1.85} aria-hidden="true" />
                </span>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="אימות סיסמה"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-300 bg-slate-100/90 py-3 pr-11 pl-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label="הצג או הסתר אימות סיסמה"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-[19px] w-[19px]" strokeWidth={1.85} />
                  ) : (
                    <Eye className="h-[19px] w-[19px]" strokeWidth={1.85} />
                  )}
                </button>
              </div>
            )}

            {!isSignup && (
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  שכחתי סיסמה?
                </button>
              </div>
            )}

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-700">
                {error}
              </p>
            )}
            {info && (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-xs font-medium text-emerald-700">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-l from-[#00b4ff] via-[#007dff] to-[#0055ff] py-3 font-display text-[17px] font-bold text-white shadow-[0_8px_20px_rgba(0,119,255,0.34)] transition hover:brightness-105 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'טוען...' : isSignup ? 'הרשמה' : 'התחבר'}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs font-medium text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>או</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-50 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 01-2.39 3.62v3h3.87c2.26-2.08 3.58-5.15 3.58-8.83z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.76-2.11-6.7-4.95H1.3v3.11A12 12 0 0012 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.3a7.17 7.17 0 010-4.6V6.59H1.3a12 12 0 000 10.82l4-3.11z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 001.3 6.59l4 3.11C6.24 6.86 8.88 4.75 12 4.75z"
              />
            </svg>
            <span>{isSignup ? 'הירשם עם Google' : 'המשך עם Google'}</span>
          </button>

          <p className="mt-5 text-center text-xs font-medium text-slate-600">
            {isSignup ? 'כבר יש לך חשבון? ' : 'אין לך חשבון? '}
            <button
              type="button"
              onClick={() => switchMode(isSignup ? 'login' : 'signup')}
              className="font-bold text-blue-600 hover:underline cursor-pointer"
            >
              {isSignup ? 'התחבר' : 'הרשמה'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
