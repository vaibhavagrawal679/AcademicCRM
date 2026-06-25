import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

// Demo accounts
const DEMO_USERS = [
  { email: 'admin@academia.com',    password: 'admin123',   name: 'Admin User',      role: 'Administrator' },
  { email: 'rahul@academia.com',    password: 'exec123',    name: 'Rahul Sharma',    role: 'Sales Executive' },
  { email: 'priya@academia.com',    password: 'exec123',    name: 'Priya Patel',     role: 'Sales Executive' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800)); // Simulated delay

    const user = DEMO_USERS.find(
      (u) => u.email === form.email && u.password === form.password
    );

    if (user) {
      const fakeToken = btoa(JSON.stringify({ sub: user.email, role: user.role, exp: Date.now() + 86400000 }));
      login(fakeToken, { name: user.name, email: user.email, role: user.role });
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/dashboard');
    } else {
      toast.error('Invalid credentials. Try admin@academia.com / admin123');
    }
    setLoading(false);
  };

  const fillDemo = (idx) => {
    setForm({ email: DEMO_USERS[idx].email, password: DEMO_USERS[idx].password });
  };

  return (
    <div className="min-h-screen auth-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-600 shadow-2xl shadow-brand-600/40 mb-4">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">AcademiaCRM</h1>
          <p className="text-slate-400 mt-1 text-sm">B2B Academia Sales Intelligence Platform</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <h2 className="text-xl font-bold text-slate-100 mb-1">Welcome back</h2>
          <p className="text-slate-400 text-sm mb-6">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Email Address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@academia.com"
                className="form-input"
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="form-label">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="form-input pr-10"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-slate-700/50">
            <p className="text-xs text-slate-500 text-center mb-3 flex items-center gap-2 justify-center">
              <Sparkles className="w-3 h-3 text-violet-400" />
              Quick demo access
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_USERS.map((u, i) => (
                <button
                  key={i}
                  onClick={() => fillDemo(i)}
                  className="text-center p-2.5 rounded-lg bg-slate-700/40 hover:bg-slate-700/70 transition-colors border border-slate-600/40 hover:border-brand-500/40"
                >
                  <div className="text-[11px] font-semibold text-slate-200 truncate">{u.name.split(' ')[0]}</div>
                  <div className="text-[9px] text-slate-500 truncate">{u.role}</div>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
