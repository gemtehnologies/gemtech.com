import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { Lock, Key, ArrowLeft, CheckCircle2, ShieldAlert, Copy, Check, Loader2 } from 'lucide-react';

export default function AdminLogin() {
  const [mode, setMode] = useState<'login' | 'forgot' | 'verify' | 'success'>('login');
  
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Reset password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI status states
  const [error, setError] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (res.ok) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        
        // Redirect based on permissions
        const userPermissions = data.user.permissions || [];
        if (userPermissions.includes('projects')) {
          navigate('/admin/projects');
        } else if (userPermissions.includes('content')) {
          navigate('/admin/settings');
        } else if (userPermissions.includes('messages')) {
          navigate('/admin/messages');
        } else if (userPermissions.includes('admins')) {
          navigate('/admin/users');
        } else {
          navigate('/admin/projects');
        }
      } else {
        setError(data.error || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetCode = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail })
      });
      const data = await res.json();

      if (res.ok) {
        setGeneratedCode(data.code);
        if (data.code) {
          setResetCode(data.code); // Pre-fill for ease of testing
        }
        setMode('verify');
        showToast(`A 6-digit reset code has been sent/generated for ${resetEmail}.`, 'success');
      } else {
        setError(data.error || 'Failed to request password reset code.');
      }
    } catch (err) {
      setError('Network error. Unable to reach server.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail,
          code: resetCode,
          newPassword
        })
      });
      const data = await res.json();

      if (res.ok) {
        setMode('success');
        showToast(data.message || 'Password successfully updated!', 'success');
      } else {
        setError(data.error || 'Password reset failed.');
      }
    } catch (err) {
      setError('Network error during password reset.');
    } finally {
      setLoading(false);
    }
  };

  const copyCodeToClipboard = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-4 transition-colors">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 transition-colors">
        
        {/* HEADER ICON & TITLE */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary dark:bg-blue-600 rounded-full flex items-center justify-center text-white mx-auto mb-3 shadow-md">
            {mode === 'login' ? <Lock size={28} /> : <Key size={28} />}
          </div>
          <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
            {mode === 'login' && 'Admin Dashboard'}
            {mode === 'forgot' && 'Reset Admin Password'}
            {mode === 'verify' && 'Verify & Set New Password'}
            {mode === 'success' && 'Password Reset Complete'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            {mode === 'login' && 'Sign in to manage Natas & U POP Int\'l Ltd website'}
            {mode === 'forgot' && 'Enter your registered admin email address to receive a verification code'}
            {mode === 'verify' && 'Enter the 6-digit code and your new password'}
            {mode === 'success' && 'Your admin password has been updated successfully'}
          </p>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mb-4 p-3.5 bg-red-100 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 rounded-xl text-sm font-medium flex items-start gap-2">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && mode !== 'success' && (
          <div className="mb-4 p-3.5 bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs sm:text-sm font-medium">
            {successMsg}
          </div>
        )}

        {/* FORMS */}
        {/* MODE 1: LOGIN */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm" 
                placeholder="admin@example.com" 
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setResetEmail(email || 'admin@example.com');
                  }}
                  className="text-xs text-primary dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm" 
                placeholder="••••••••" 
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-primary dark:bg-blue-600 text-white font-bold hover:bg-blue-900 dark:hover:bg-blue-700 transition-all shadow-md mt-2 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
            {loading && mode === 'login' && (
              <div className="fixed inset-0 z-[99999] bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 overflow-hidden select-none">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 text-primary dark:text-blue-500 animate-spin" />
                  <span className="text-sm font-medium tracking-widest uppercase text-slate-300 animate-pulse">Authenticating</span>
                </div>
              </div>
            )}
          </form>
        )}

        {/* MODE 2: FORGOT PASSWORD REQUEST CODE */}
        {mode === 'forgot' && (
          <form onSubmit={handleRequestResetCode} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Registered Admin Email</label>
              <input 
                type="email" 
                required
                value={resetEmail}
                onChange={e => setResetEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm" 
                placeholder="admin@example.com" 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-primary dark:bg-blue-600 text-white font-bold hover:bg-blue-900 dark:hover:bg-blue-700 transition-all shadow-md mt-2 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Generating Code...</> : 'Get Reset Verification Code'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="w-full py-2.5 px-4 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft size={16} /> Back to Sign In
            </button>
          </form>
        )}

        {/* MODE 3: VERIFY CODE & SET NEW PASSWORD */}
        {mode === 'verify' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {generatedCode && (
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl text-xs text-blue-900 dark:text-blue-200 flex items-center justify-between">
                <div>
                  <span className="font-semibold block">Your Reset Verification Code:</span>
                  <span className="font-mono text-lg font-bold text-primary dark:text-blue-400 tracking-wider">{generatedCode}</span>
                </div>
                <button
                  type="button"
                  onClick={copyCodeToClipboard}
                  className="px-2.5 py-1.5 bg-white dark:bg-blue-900 border border-blue-300 dark:border-blue-700 rounded-lg text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1 hover:bg-blue-50 cursor-pointer"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">6-Digit Verification Code</label>
              <input 
                type="text" 
                required
                maxLength={6}
                value={resetCode}
                onChange={e => setResetCode(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" 
                placeholder="123456" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
              <input 
                type="password" 
                required
                minLength={6}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm" 
                placeholder="At least 6 characters" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
              <input 
                type="password" 
                required
                minLength={6}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm" 
                placeholder="Re-enter new password" 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-primary dark:bg-blue-600 text-white font-bold hover:bg-blue-900 dark:hover:bg-blue-700 transition-all shadow-md mt-2 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Resetting Password...</> : 'Save New Password'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('forgot');
                setError('');
              }}
              className="w-full py-2 px-4 rounded-xl text-slate-500 text-xs text-center hover:underline cursor-pointer"
            >
              Resend verification code
            </button>
          </form>
        )}

        {/* MODE 4: SUCCESS */}
        {mode === 'success' && (
          <div className="text-center space-y-4 py-2">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <p className="text-slate-700 dark:text-slate-200 text-sm font-medium">
              Your password has been successfully reset! You can now log in with your updated password.
            </p>
            <button
              onClick={() => {
                setMode('login');
                setEmail(resetEmail);
                setPassword('');
                setError('');
                
              }}
              className="w-full py-3 px-4 rounded-xl bg-primary dark:bg-blue-600 text-white font-bold hover:bg-blue-900 dark:hover:bg-blue-700 transition-all shadow-md cursor-pointer"
            >
              Proceed to Sign In
            </button>
          </div>
        )}
        
        <div className="mt-6 text-center">
          <a href="/" className="text-sm text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-blue-400 transition-colors">
            &larr; Back to Website
          </a>
        </div>
      </div>
    </div>
  );
}

