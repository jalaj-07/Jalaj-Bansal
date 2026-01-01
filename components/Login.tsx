import React, { useState, useEffect } from 'react';
import { UserRole, User } from '../types';
import { Briefcase, Calendar, ArrowLeft, Loader2, Lock, Mail, BadgeCheck, Hash, AlertCircle, ArrowRight, CheckCircle, Smartphone, Globe, User as UserIcon, Eye, EyeOff } from 'lucide-react';
import { Backend } from '../services/backend';
import { useToast } from './ToastContext';
import { useLocation } from 'react-router-dom';

interface LoginProps {
  onLogin: (user: User) => void;
}

type ViewState = 'role-selection' | 'login' | 'signup' | 'forgot-password';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [viewState, setViewState] = useState<ViewState>('role-selection');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const { addToast } = useToast();
  const location = useLocation();
  
  // Login/Signup Form State
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Validation State
  const [errors, setErrors] = useState<{ identifier?: string; secret?: string; name?: string; general?: string }>({});

  // Forgot Password State
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryStatus, setRecoveryStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  useEffect(() => {
    // Handle navigation from other pages (e.g., Join as Vendor)
    if (location.state) {
      const { role, mode } = location.state;
      if (role) setSelectedRole(role);
      if (mode === 'signup') setViewState('signup');
      else if (mode === 'login') setViewState('login');
    }
  }, [location]);

  const validateForm = () => {
    const newErrors: typeof errors = {};
    let isValid = true;

    // Identifier Validation
    if (!identifier.trim()) {
      newErrors.identifier = 'This field is required';
      isValid = false;
    } else if (selectedRole === UserRole.CLIENT && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      newErrors.identifier = 'Please enter a valid email address';
      isValid = false;
    }

    // Password Validation
    if (!secret) {
      newErrors.secret = 'Password is required';
      isValid = false;
    } else if (viewState === 'signup' && secret.length < 6) {
      newErrors.secret = 'Password must be at least 6 characters';
      isValid = false;
    }

    // Name Validation (Signup only)
    if (viewState === 'signup' && !name.trim()) {
      newErrors.name = 'Full Name is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setViewState('login');
    setErrors({});
    
    // Reset form fields to ensure security/privacy
    setIdentifier('');
    setSecret('');
    setName('');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    
    if (!validateForm()) {
        addToast('Please fix the errors in the form', 'error');
        return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      let user;
      if (viewState === 'signup') {
         // Register logic
         user = await Backend.Auth.register({
            name,
            email: identifier,
            password: secret,
            role: selectedRole
         });
         addToast('Account created successfully!', 'success');
      } else {
         // Login logic
         user = await Backend.Auth.login(selectedRole, identifier, secret);
      }
      onLogin(user);
    } catch (err: any) {
      setErrors({ general: err.message || 'Authentication failed' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecoverPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryEmail.trim()) {
        addToast('Please enter your email', 'error');
        return;
    }
    
    setRecoveryStatus('sending');
    try {
      await Backend.Auth.recoverPassword(recoveryEmail);
      setRecoveryStatus('sent');
    } catch (err) {
      // Even if failed (in a real app), usually show success or generic msg to prevent enumeration
      setRecoveryStatus('sent');
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
      setIsLoading(true);
      // Simulate social auth delay
      setTimeout(async () => {
          setIsLoading(false);
          // Default to Client role for social login demo
          const role = selectedRole || UserRole.CLIENT;
          
          // Mock social login user
          const socialUser: User = {
             id: `social-${Date.now()}`,
             name: 'Social User',
             role: role,
             avatar: `https://ui-avatars.com/api/?name=Social+User&background=random`,
             email: 'social@example.com'
          };
          
          // CRITICAL: Manually save session because Backend.Auth.login is skipped
          localStorage.setItem('eventide_session', JSON.stringify(socialUser));
          
          onLogin(socialUser);
          
          addToast(`Signed in with ${provider === 'google' ? 'Google' : 'Apple'}`, 'success');
      }, 1500);
  };

  const RoleCard = ({ role, icon: Icon, title, desc, gradient }: any) => (
    <button 
      onClick={() => handleRoleSelect(role)}
      className="group relative overflow-hidden rounded-3xl bg-white p-8 text-left shadow-lg transition-all hover:-translate-y-2 hover:shadow-2xl border border-slate-100 w-full h-full flex flex-col"
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 transition-opacity group-hover:opacity-5`}></div>
      <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-md group-hover:scale-110 transition-transform`}>
        <Icon size={28} />
      </div>
      <h3 className="mb-2 text-2xl font-bold text-slate-900">{title}</h3>
      <p className="text-slate-500 mb-6 flex-grow">{desc}</p>
      <div className="flex items-center text-sm font-bold text-slate-900 opacity-0 transition-opacity group-hover:opacity-100 mt-auto">
        Enter Portal <span className="ml-2">→</span>
      </div>
    </button>
  );

  // --- View: Role Selection ---
  if (viewState === 'role-selection') {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col justify-center items-center px-4 bg-slate-50">
        <div className="text-center max-w-2xl mx-auto mb-16 animate-fade-in-up">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Welcome to Eventide</h1>
          <p className="text-xl text-slate-500">Choose your role to access your personalized workspace.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full px-4 animate-fade-in-up" style={{animationDelay: '200ms'}}>
          <RoleCard 
            role={UserRole.CLIENT}
            icon={UserIcon}
            title="Client"
            desc="Plan your dream event, discover experiences, and book top vendors."
            gradient="from-indigo-500 to-blue-500"
          />
          <RoleCard 
            role={UserRole.VENDOR}
            icon={Briefcase}
            title="Vendor"
            desc="Manage your business, receive bookings, and track your earnings."
            gradient="from-pink-500 to-rose-500"
          />
          <RoleCard 
            role={UserRole.PLANNER}
            icon={Calendar}
            title="Planner"
            desc="Coordinate multiple projects, manage clients, and build timelines."
            gradient="from-violet-500 to-purple-500"
          />
        </div>
        
        <div className="mt-12 text-slate-400 text-sm">
           Already have an account? Select your role to sign in.
        </div>
      </div>
    );
  }

  // --- View: Login, Signup & Forgot Password Container ---
  return (
    <div className="min-h-screen pt-24 pb-12 flex flex-col justify-center items-center px-4 bg-slate-50 animate-fade-in-up">
      <div className="w-full max-w-md">
        <button 
          onClick={() => {
            if (viewState === 'forgot-password' || viewState === 'signup') {
                 setErrors({});
                 setViewState('login');
            }
            else setViewState('role-selection');
          }} 
          className="mb-8 flex items-center text-slate-500 hover:text-slate-800 transition-colors font-medium"
        >
          <ArrowLeft size={20} className="mr-2" /> Back
        </button>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative">
          {/* Header Section */}
          <div className="p-8 pb-6 text-center">
            <div className={`mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white mb-4 shadow-lg transform transition-transform ${
               selectedRole === UserRole.CLIENT ? 'from-indigo-500 to-blue-500' :
               selectedRole === UserRole.VENDOR ? 'from-pink-500 to-rose-500' :
               'from-violet-500 to-purple-500'
            }`}>
               {selectedRole === UserRole.CLIENT && <UserIcon size={32} />}
               {selectedRole === UserRole.VENDOR && <Briefcase size={32} />}
               {selectedRole === UserRole.PLANNER && <Calendar size={32} />}
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {viewState === 'forgot-password' ? 'Account Recovery' : 
               viewState === 'signup' ? `Join as ${selectedRole === UserRole.CLIENT ? 'Client' : selectedRole === UserRole.VENDOR ? 'Vendor' : 'Planner'}` :
               selectedRole === UserRole.CLIENT ? 'Client Sign In' :
               selectedRole === UserRole.VENDOR ? 'Vendor Portal' :
               'Planner Workspace'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              {viewState === 'forgot-password' ? 'We will send you a link to reset your password.' : 
               viewState === 'signup' ? 'Create your account to get started' : 
               'Secure access to your dashboard'}
            </p>
          </div>

          <div className="p-8 pt-0">
             {(viewState === 'login' || viewState === 'signup') ? (
                <>
                {/* Social Login Buttons */}
                <div className="space-y-3 mb-6">
                    <button 
                        type="button"
                        onClick={() => handleSocialLogin('google')}
                        disabled={isLoading}
                        className="w-full py-3.5 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-3 bg-white text-slate-700 hover:shadow-md disabled:opacity-70 text-sm"
                    >
                        <Globe size={18} /> Sign in with Google
                    </button>
                    <button 
                        type="button"
                        onClick={() => handleSocialLogin('apple')}
                        disabled={isLoading}
                        className="w-full py-3.5 border border-slate-900 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-md hover:shadow-lg disabled:opacity-70 text-sm"
                    >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.21-1.23 3.91-1.23.93.03 2.05.47 2.87 1.43-2.6 1.43-2.15 5.56.59 6.74-.62 1.94-1.57 3.82-2.45 5.29zm-3.69-13.8c.84-1.08 1.4-2.58 1.25-4.08-1.29.08-2.85.93-3.76 2.01-.76.9-1.43 2.37-1.25 3.75 1.43.11 2.87-.66 3.76-1.68z"></path></svg>
                        Sign in with Apple
                    </button>
                </div>

                <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-slate-400 font-medium">Or continue with email</span>
                    </div>
                </div>

                {/* Main Auth Form */}
                <form onSubmit={handleAuthSubmit} className="space-y-5">
                  {viewState === 'signup' && (
                     <div className="animate-fade-in-up">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                           Full Name
                        </label>
                        <div className="relative group">
                           <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.name ? 'text-red-400' : 'text-slate-400 group-focus-within:text-primary'}`}>
                              <UserIcon size={18} />
                           </div>
                           <input 
                              type="text" 
                              name="name"
                              autoComplete="name"
                              value={name}
                              onChange={(e) => { setName(e.target.value); if(errors.name) setErrors({...errors, name: undefined}); }}
                              className={`w-full pl-11 pr-4 py-3.5 bg-slate-50 border rounded-xl focus:ring-4 outline-none transition-all font-medium ${
                                errors.name 
                                  ? 'border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50' 
                                  : 'border-slate-200 focus:border-primary focus:ring-primary/20'
                              }`}
                              placeholder="e.g. Jane Smith"
                           />
                        </div>
                        {errors.name && <p className="text-red-500 text-xs mt-1 font-medium ml-1">{errors.name}</p>}
                     </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                      {selectedRole === UserRole.CLIENT ? 'Email Address' :
                       selectedRole === UserRole.VENDOR ? 'Business ID or Email' :
                       'Planner License ID or Email'}
                    </label>
                    <div className="relative group">
                       <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.identifier ? 'text-red-400' : 'text-slate-400 group-focus-within:text-primary'}`}>
                          {selectedRole === UserRole.CLIENT && <Mail size={18} />}
                          {selectedRole === UserRole.VENDOR && <Hash size={18} />}
                          {selectedRole === UserRole.PLANNER && <BadgeCheck size={18} />}
                       </div>
                       <input 
                         type="text"
                         name="identifier"
                         autoComplete={selectedRole === UserRole.CLIENT ? "email" : "username"}
                         value={identifier}
                         onChange={(e) => { setIdentifier(e.target.value); if(errors.identifier) setErrors({...errors, identifier: undefined}); }}
                         className={`w-full pl-11 pr-4 py-3.5 bg-slate-50 border rounded-xl focus:ring-4 outline-none transition-all font-medium ${
                           errors.identifier 
                             ? 'border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50' 
                             : 'border-slate-200 focus:border-primary focus:ring-primary/20'
                         }`}
                         placeholder={
                           selectedRole === UserRole.CLIENT ? 'your@email.com' :
                           selectedRole === UserRole.VENDOR ? 'Business ID' :
                           'Planner ID'
                         }
                       />
                    </div>
                    {errors.identifier && <p className="text-red-500 text-xs mt-1 font-medium ml-1">{errors.identifier}</p>}
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                       <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Password</label>
                       {viewState === 'login' && (
                           <button 
                           type="button"
                           onClick={() => { setViewState('forgot-password'); setErrors({}); }}
                           className="text-xs font-bold text-primary hover:text-indigo-700 transition-colors"
                           >
                           Forgot Password?
                           </button>
                       )}
                    </div>
                    <div className="relative group">
                       <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${errors.secret ? 'text-red-400' : 'text-slate-400 group-focus-within:text-primary'}`}>
                          <Lock size={18} />
                       </div>
                       <input 
                         type={showPassword ? "text" : "password"}
                         name="password"
                         autoComplete={viewState === 'signup' ? "new-password" : "current-password"}
                         value={secret}
                         onChange={(e) => { setSecret(e.target.value); if(errors.secret) setErrors({...errors, secret: undefined}); }}
                         className={`w-full pl-11 pr-12 py-3.5 bg-slate-50 border rounded-xl focus:ring-4 outline-none transition-all font-medium ${
                            errors.secret 
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50' 
                              : 'border-slate-200 focus:border-primary focus:ring-primary/20'
                         }`}
                         placeholder="Enter your password"
                       />
                       <button 
                         type="button"
                         onClick={() => setShowPassword(!showPassword)}
                         className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                       >
                         {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                       </button>
                    </div>
                    {errors.secret && <p className="text-red-500 text-xs mt-1 font-medium ml-1">{errors.secret}</p>}
                  </div>

                  {errors.general && (
                    <div className="p-4 bg-red-50 text-red-600 text-sm rounded-xl flex items-start gap-3 animate-fade-in-up border border-red-100">
                       <AlertCircle size={18} className="flex-shrink-0 mt-0.5" /> 
                       <div>
                         <span className="font-bold block">Access Denied</span>
                         {errors.general}
                       </div>
                    </div>
                  )}

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-primary hover:shadow-primary/30 hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0 flex justify-center items-center gap-2"
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : viewState === 'signup' ? <>Sign Up <ArrowRight size={18} /></> : <>Sign In <ArrowRight size={18} /></>}
                  </button>
                </form>

                <div className="text-center pt-6">
                    {viewState === 'login' ? (
                        <p className="text-sm text-slate-500">
                            Don't have an account? <button onClick={() => { setViewState('signup'); setErrors({}); }} className="font-bold text-primary hover:underline">Sign up for free</button>
                        </p>
                    ) : (
                        <p className="text-sm text-slate-500">
                            Already have an account? <button onClick={() => { setViewState('login'); setErrors({}); }} className="font-bold text-primary hover:underline">Log in</button>
                        </p>
                    )}
                </div>
                </>
             ) : (
                // --- Forgot Password View ---
                <div className="animate-fade-in-up">
                   {recoveryStatus === 'sent' ? (
                     <div className="text-center space-y-6 py-4">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse-slow">
                           <CheckCircle size={32} />
                        </div>
                        <div>
                           <h3 className="text-xl font-bold text-slate-900">Check your inbox</h3>
                           <p className="text-slate-500 mt-2">
                             If an account exists for <span className="font-semibold text-slate-900">{recoveryEmail}</span>, we've sent instructions to reset your password.
                           </p>
                        </div>
                        <button 
                          onClick={() => setViewState('login')}
                          className="w-full py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                        >
                          Return to Login
                        </button>
                     </div>
                   ) : (
                     <form onSubmit={handleRecoverPassword} className="space-y-5">
                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-sm text-blue-700 mb-6">
                           <p className="flex gap-2">
                              <AlertCircle size={16} className="shrink-0 mt-0.5" />
                              Enter the email address associated with your account and we'll send you a link to reset your password.
                           </p>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                            Email or User ID
                          </label>
                          <div className="relative group">
                             <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                                <Mail size={18} />
                             </div>
                             <input 
                               type="text" 
                               name="recoveryIdentifier"
                               autoComplete="username"
                               value={recoveryEmail}
                               onChange={(e) => setRecoveryEmail(e.target.value)}
                               className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                               placeholder="Enter your registered email"
                             />
                          </div>
                        </div>

                        <button 
                          type="submit" 
                          disabled={recoveryStatus === 'sending'}
                          className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-primary transition-all disabled:opacity-70 flex justify-center items-center gap-2 hover:-translate-y-0.5"
                        >
                          {recoveryStatus === 'sending' ? <Loader2 className="animate-spin" /> : 'Send Recovery Link'}
                        </button>
                     </form>
                   )}
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;