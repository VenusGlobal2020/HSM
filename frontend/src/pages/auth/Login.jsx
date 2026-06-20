import { useState } from 'react';
import { User as UserIcon, Lock, Eye, EyeOff, ScanFace, ShieldCheck, MapPin, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../../components/ui/BrandMark';
import ThemeToggle from '../../components/ui/ThemeToggle';

const features = [
  { icon: ScanFace, text: 'Face-recognition identification' },
  { icon: ShieldCheck, text: 'Role-based, audited access' },
  { icon: MapPin, text: 'Live attendance & location tracking' },
];

function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('Please enter both username and password');
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-paper-50 dark:bg-ink-950">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>

      {/* Subtle accent glow, not a busy gradient backdrop */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-accent-200/30 blur-3xl dark:bg-accent-900/20" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-info-500/10 blur-3xl" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
          {/* Branding panel */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden lg:block"
          >
            <div className="flex items-center gap-3">
              <BrandMark size="lg" />
              <div>
                <p className="font-display text-2xl font-semibold text-ink-900 dark:text-ink-50">HSM</p>
                <p className="text-sm text-ink-500 dark:text-ink-400">History Sheeter Management</p>
              </div>
            </div>

            <h2 className="mt-8 font-display text-4xl font-semibold leading-tight text-ink-900 dark:text-ink-50">
              Digital case records,
              <span className="block text-accent-600 dark:text-accent-400">verified by face.</span>
            </h2>
            <p className="mt-4 max-w-md text-ink-500 dark:text-ink-400">
              Sign in to manage history sheeter dossiers, monitor attendance and search records with biometric confidence.
            </p>

            <ul className="mt-8 space-y-3">
              {features.map((f) => (
                <li key={f.text} className="flex items-center gap-3 text-ink-600 dark:text-ink-300">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300">
                    <f.icon size={16} />
                  </span>
                  <span className="text-sm font-medium">{f.text}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Form panel */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="rounded-2xl border border-ink-200 bg-white p-8 shadow-xl shadow-ink-900/5 dark:border-ink-800 dark:bg-ink-900 sm:p-10">
              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <BrandMark />
                <div>
                  <p className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">HSM</p>
                  <p className="text-xs text-ink-500 dark:text-ink-400">History Sheeter Management</p>
                </div>
              </div>

              <h3 className="font-display text-2xl font-semibold text-ink-900 dark:text-ink-50">Sign in</h3>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Enter your credentials to continue</p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-ink-700 dark:text-ink-300">Username</label>
                  <div className="relative">
                    <UserIcon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                    <input
                      type="text"
                      autoFocus
                      autoComplete="username"
                      className="w-full rounded-xl border border-ink-300 bg-ink-50 py-3 pl-11 pr-4 text-sm text-ink-900 outline-none transition-colors focus:border-accent-500 focus:bg-white focus:ring-2 focus:ring-accent-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100 dark:focus:bg-ink-900"
                      placeholder="e.g. station_admin"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-ink-700 dark:text-ink-300">Password</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="w-full rounded-xl border border-ink-300 bg-ink-50 py-3 pl-11 pr-11 text-sm text-ink-900 outline-none transition-colors focus:border-accent-500 focus:bg-white focus:ring-2 focus:ring-accent-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100 dark:focus:bg-ink-900"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-accent-600"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 py-3.5 font-medium text-white shadow-sm transition-colors hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : (
                    <>
                      Sign in <ArrowRight size={16} />
                    </>
                  )}
                </motion.button>
              </form>

              <p className="mt-8 text-center text-xs text-ink-400 dark:text-ink-500">
                &copy; {new Date().getFullYear()} HSM - History Sheeter Management. All rights reserved.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Login;
