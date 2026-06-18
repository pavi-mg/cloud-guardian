import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { ParticleBackground } from '@/components/effects/ParticleBackground';
import { useAuth } from '@/hooks/useAuth';
import { validateForm } from '@/utils/validators';

export default function SignUp() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signUp, error: authError, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Navigate to dashboard on successful sign-up (requirement 1.4)
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (field: keyof typeof formData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear field error on change (requirement 2.7)
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    // Clear auth error when user starts typing again
    if (authError) {
      clearError();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validate form (requirements 2.1-2.5, 2.8)
    const validation = validateForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    await signUp(formData);
    setIsSubmitting(false);
  };

  return (
    <PageWrapper animationVariant="fade">
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0a0a1a] to-[#1a1a2e] px-4">
        {/* Particle background - stars variant */}
        <ParticleBackground variant="stars" density="medium" interactive />

        {/* Glassmorphism card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative z-10 w-full max-w-md backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white">Create Account</h1>
            <p className="text-gray-400 mt-2">
              Join Cloud Guardian to monitor your cloud
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Name"
              type="text"
              value={formData.name}
              onChange={handleChange('name')}
              error={errors.name}
              required
            />

            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
              error={errors.email}
              required
            />

            <Input
              label="Password"
              type="password"
              value={formData.password}
              onChange={handleChange('password')}
              error={errors.password}
              showPasswordToggle
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={errors.confirmPassword}
              showPasswordToggle
              required
            />

            <Button
              type="submit"
              variant="primary"
              glow
              fullWidth
              disabled={isSubmitting}
              className="mt-6"
            >
              {isSubmitting ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </form>

          {/* Link to sign in */}
          <p className="mt-6 text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link
              to="/signin"
              className="text-electric-blue hover:underline transition-colors"
            >
              Sign In
            </Link>
          </p>
        </motion.div>

        {/* Auth error toast (requirement 1.8, 15.1) - slides in from right */}
        <AnimatePresence>
          {authError && (
            <motion.div
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="fixed top-6 right-6 z-50 bg-red-500/20 border border-red-500/50 backdrop-blur-md rounded-lg px-5 py-3 text-sm text-red-200 shadow-lg max-w-sm"
              role="alert"
            >
              {authError}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
