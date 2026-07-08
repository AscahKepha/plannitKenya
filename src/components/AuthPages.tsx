import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Ticket,
  CheckCircle2,
} from 'lucide-react';

interface AuthPagesProps {
  initialMode: 'login' | 'signup';
  onBackToHome: () => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

export default function AuthPages({ initialMode, onBackToHome }: AuthPagesProps) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    rememberMe: false,
    acceptTerms: false,
    role: 'attendee' as 'attendee' | 'organizer',
  });

  useEffect(() => {
    setIsSignUp(initialMode === 'signup');
    setFormError('');
  }, [initialMode]);

  const updateField = (field: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFormError('');
  };

  const handleSocialAuth = (provider: 'google' | 'apple') => {
    console.debug(`Social auth via ${provider} — wire up OAuth when backend is ready.`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (isSignUp) {
      if (!form.fullName.trim()) {
        setFormError('Please enter your full name.');
        return;
      }
      if (form.password.length < 8) {
        setFormError('Password must be at least 8 characters.');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
      if (!form.acceptTerms) {
        setFormError('Please accept the Terms of Service to continue.');
        return;
      }
    }

    console.debug(isSignUp ? 'Sign up submitted' : 'Login submitted', form);
  };

  const inputClass =
    'block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-white text-sm text-[#1A2B27] placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-100 transition-all duration-200 font-medium';

  return (
    <section className="relative pt-28 pb-16 min-h-screen bg-[#FAF8F5] overflow-hidden antialiased selection:bg-[#FF7A00] selection:text-white">
      {/* Full-width backdrop — warm light tone */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#FAF8F5] via-stone-50 to-slate-100" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #FF7A00 0.5px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      {/* Left side accent — decorative only */}
      <div className="hidden xl:flex absolute left-6 2xl:left-16 top-1/2 -translate-y-1/2 flex-col gap-4 w-52 pointer-events-none">
        <div className="bg-slate-100/90 border border-slate-200/80 rounded-2xl p-5 shadow-md shadow-slate-200/60">
          <p className="text-[#FF7A00] text-xs font-bold uppercase tracking-wider mb-1">Trending Now</p>
          <p className="text-[#1A2B27] font-bold text-lg leading-tight">Nairobi Music Festival</p>
          <p className="text-slate-500 text-sm mt-1">2,400+ attending</p>
        </div>
        <div className="bg-slate-100/90 border border-slate-200/80 rounded-2xl p-5 shadow-md shadow-slate-200/60 ml-8">
          <p className="text-[#FF7A00] text-xs font-bold uppercase tracking-wider mb-1">This Weekend</p>
          <p className="text-[#1A2B27] font-bold text-lg leading-tight">Tech Summit KE</p>
          <p className="text-slate-500 text-sm mt-1">Mombasa · 850 seats left</p>
        </div>
      </div>

      {/* Right side accent — decorative only */}
      <div className="hidden xl:flex absolute right-6 2xl:right-16 top-1/2 -translate-y-1/2 flex-col gap-4 w-52 pointer-events-none">
        <div className="bg-slate-100/90 border border-slate-200/80 rounded-2xl p-5 shadow-md shadow-slate-200/60 ml-auto">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Across Kenya</p>
          <p className="text-[#1A2B27] font-black text-3xl">47</p>
          <p className="text-slate-600 text-sm">Counties covered</p>
        </div>
        <div className="bg-slate-100/90 border border-slate-200/80 rounded-2xl p-5 shadow-md shadow-slate-200/60">
          <p className="text-[#FF7A00] text-xs font-bold uppercase tracking-wider mb-1">Live Events</p>
          <p className="text-[#1A2B27] font-black text-3xl">120+</p>
          <p className="text-slate-600 text-sm">Happening this month</p>
        </div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-200/70 overflow-hidden grid lg:grid-cols-[1fr_1.1fr]">

          {/* Left panel — brand context */}
          <div className="hidden lg:flex flex-col justify-between bg-[#1A2B27] p-10 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <img
                src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1000"
                alt=""
                className="w-full h-full object-cover mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-[#1A2B27]/90" />
            </div>

            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-[#FF7A00]/15 flex items-center justify-center text-[#FF7A00] mb-6">
                {isSignUp ? <Ticket size={24} /> : <ShieldCheck size={24} />}
              </div>
              <h2 className="text-2xl font-black text-white leading-tight mb-4">
                {isSignUp
                  ? 'Join Kenya\'s premier event platform'
                  : 'Welcome back to plannitKenya'}
              </h2>
              <p className="text-white/70 text-sm leading-relaxed">
                {isSignUp
                  ? 'Discover concerts, conferences, and community gatherings across all 47 counties — or launch your own event in minutes.'
                  : 'Access your tickets, manage bookings, and stay updated on events you love.'}
              </p>
            </div>

            <ul className="relative z-10 space-y-3 mt-10">
              {[
                'Secure M-Pesa & card payments',
                'Instant QR ticket delivery',
                'Real-time event analytics',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-white/80">
                  <CheckCircle2 size={16} className="text-[#FF7A00] shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right panel — form */}
          <div className="p-8 sm:p-10 lg:p-12 bg-white">
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-black text-[#1A2B27] tracking-tight">
                {isSignUp ? 'Create your account' : 'Sign in to your account'}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {isSignUp ? 'Already have an account? ' : 'Don\'t have an account? '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setFormError('');
                  }}
                  className="font-bold text-[#FF7A00] hover:text-[#E06B00] transition-colors"
                >
                  {isSignUp ? 'Sign in' : 'Register for free'}
                </button>
              </p>
            </div>

            {/* Social auth */}
            <div className="space-y-3 mb-6">
              <button
                type="button"
                onClick={() => handleSocialAuth('google')}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-[#1A2B27] transition-all duration-200 shadow-sm hover:shadow-md hover:border-slate-300"
              >
                <GoogleIcon />
                Continue with Google
              </button>
              <button
                type="button"
                onClick={() => handleSocialAuth('apple')}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-[#1A2B27] transition-all duration-200 shadow-sm hover:shadow-md hover:border-slate-300"
              >
                <AppleIcon />
                Continue with Apple
              </button>
            </div>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-wider">
                <span className="bg-white px-3 text-slate-400 font-semibold">or continue with email</span>
              </div>
            </div>

            {formError && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                        <User size={18} />
                      </div>
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder="e.g. Moraa Kepha"
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                      I want to
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {(['attendee', 'organizer'] as const).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => updateField('role', role)}
                          className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                            form.role === role
                              ? 'border-[#FF7A00] bg-[#FF7A00]/5 text-[#1A2B27]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {role === 'attendee' ? 'Attend Events' : 'Host Events'}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="name@domain.co.ke"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              {isSignUp && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Phone Number <span className="normal-case font-normal text-slate-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                      <Phone size={18} />
                    </div>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+254 712 345 678"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Password
                  </label>
                  {!isSignUp && (
                    <button type="button" className="text-xs font-semibold text-[#FF7A00] hover:text-[#E06B00] transition-colors">
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Lock size={18} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder={isSignUp ? 'Min. 8 characters' : '••••••••'}
                    className={`${inputClass} pr-10`}
                    required
                    minLength={isSignUp ? 8 : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {isSignUp && form.password.length > 0 && (
                  <div className="mt-2 flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          form.password.length >= level * 3
                            ? form.password.length >= 12
                              ? 'bg-green-500'
                              : form.password.length >= 8
                                ? 'bg-[#FF7A00]'
                                : 'bg-amber-400'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {isSignUp && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                      <Lock size={18} />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      placeholder="Re-enter your password"
                      className={`${inputClass} pr-10 ${
                        form.confirmPassword && form.password !== form.confirmPassword
                          ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                          : ''
                      }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {form.confirmPassword && form.password !== form.confirmPassword && (
                    <p className="mt-1.5 text-xs text-red-500 font-medium">Passwords do not match</p>
                  )}
                </div>
              )}

              {!isSignUp && (
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.rememberMe}
                    onChange={(e) => updateField('rememberMe', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]/30"
                  />
                  <span className="text-sm text-slate-600">Remember me for 30 days</span>
                </label>
              )}

              {isSignUp && (
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.acceptTerms}
                    onChange={(e) => updateField('acceptTerms', e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-[#FF7A00] focus:ring-[#FF7A00]/30"
                    required
                  />
                  <span className="text-sm text-slate-600 leading-snug">
                    I agree to the{' '}
                    <a href="#" className="text-[#FF7A00] font-semibold hover:underline">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-[#FF7A00] font-semibold hover:underline">Privacy Policy</a>
                  </span>
                </label>
              )}

              <button
                type="submit"
                className="w-full mt-2 bg-[#FF7A00] hover:bg-[#E06B00] text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-[#FF7A00]/20 group"
              >
                {isSignUp ? 'Create Account' : 'Sign In'}
                <ArrowRight size={16} className="transform transition-transform group-hover:translate-x-1" />
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-400">
              <button
                type="button"
                onClick={onBackToHome}
                className="text-slate-500 hover:text-[#1A2B27] font-medium transition-colors"
              >
                ← Back to homepage
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
