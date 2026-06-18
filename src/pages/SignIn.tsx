import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { ParticleBackground } from '@/components/effects/ParticleBackground';
import { useAuth } from '@/hooks/useAuth';
import { validateSignIn } from '@/utils/validators';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const { authenticate, isAuthenticated, error: authError, loading, clearError } = useAuth();
  const navigate = useNavigate();
  const hasSubmitted = useRef(false);

  // Navigate to dashboard on successful authentication
  useEffect(() => {
    if (isAuthenticated && hasSubmitted.current) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Show error toast when auth error occurs
  useEffect(() => {
    if (authError && hasSubmitted.current) {
      setToastMessage(authError);
      setShowToast(true);
      const timer = setTimeout(() => {
        setShowToast(false);
        clearError();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [authError, clearError]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const validation = validateSignIn({ email, password });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Clear previous errors
    setErrors({});
    setShowToast(false);
    hasSubmitted.current = true;

    await authenticate({ email, password });
  };

  return (
    <PageWrapper className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0a0a1a] to-[#1a1a2e]">
      {/* Particle background - stars variant, low density */}
      <ParticleBackground variant="stars" density="low" />

      {/* Glassmorphism Sign In Card */}
      <motion.div
        className="relative z-10 w-full max-w-md mx-4"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Heading */}
          <h1 className="text-3xl font-bold text-white text-center mb-8">
            Sign In
          </h1>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(v) => {
                setEmail(v);
                if (errors.email) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.email;
                    return next;
                  });
                }
              }}
              error={errors.email}
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(v) => {
                setPassword(v);
                if (errors.password) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.password;
                    return next;
                  });
                }
              }}
              error={errors.password}
              showPasswordToggle
              required
            />

            <Button
              type="submit"
              variant="primary"
              glow
              fullWidth
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          {/* Link to Sign Up */}
          <p className="mt-6 text-center text-sm text-gray-400">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="text-electric-blue hover:text-electric-blue/80 transition-colors font-medium"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </motion.div>

      {/* Error Toast - slides in from the right */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-6 right-6 z-50 max-w-sm bg-red-500/20 border border-red-500/50 backdrop-blur-md rounded-lg px-5 py-3 shadow-lg"
          >
            <p className="text-red-300 text-sm font-medium">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}
