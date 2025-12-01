import React, { useState } from 'react';
import PixelBlast from '../ui/PixelBlast';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});

  const { login, register, loading } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (isLogin) {
      const result = await login({
        username: formData.username,
        password: formData.password
      });

      if (!result.success && result.message) {
        setErrors({ general: result.message });
      }
    } else {
      const result = await register(formData);

      if (result.success) {
        setIsLogin(true);
        setFormData({ username: '', email: '', password: '' });
      } else if (result.message) {
        setErrors({ general: result.message });
      }
    }
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      {/* PixelBlast as full background */}
      <div className="absolute inset-0 w-full h-full z-0">
        <PixelBlast
          variant="circle"
          pixelSize={6}
          color="#00ff26"
          patternScale={3}
          patternDensity={1.2}
          pixelSizeJitter={0.5}
          enableRipples
          rippleSpeed={0.4}
          rippleThickness={0.12}
          rippleIntensityScale={1.5}
          speed={0.6}
          edgeFade={0.25}
          transparent
        />

      </div>

      {/* Login Card Centered */}
      <div className="relative z-10 w-full max-w-md p-8 flex flex-col items-center justify-center">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="flex text-4xl font-cyber font-bold text-neon-green mb-2">
            SECTION <img src="/section8.png" alt="Section8 Logo" className='h-24 w-18 rotate-90 ml-3' />
          </h1>
        </div>

        {/* Login/Register Form */}
        <div className="p-8 rounded-xl bg-black/60 shadow-lg">
          <div className="flex mb-6 bg-dark-200 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-mono transition-all ${isLogin
                ? 'bg-neon-green/20 text-neon-green border border-neon-green/50'
                : 'text-gray-400 hover:text-neon-green'
                }`}
            >
              LOGIN
            </button>
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-mono transition-all ${!isLogin
                ? 'bg-neon-green/20 text-neon-green border border-neon-green/50'
                : 'text-gray-400 hover:text-neon-green'
                }`}
            >
              REGISTER
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username */}
            <div>
              <label className="block text-neon-green text-sm font-mono mb-2">
                USERNAME
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="cyber-input w-full pl-10 pr-4 py-3 rounded-lg bg-dark-200 border border-neon-green/30 focus:border-neon-blue text-neon-green placeholder-gray-500"
                  placeholder="Enter username"
                  required
                />
              </div>
              {errors.username && (
                <p className="text-red-500 text-xs mt-1">{errors.username}</p>
              )}
            </div>

            {/* Email (Register only) */}
            {!isLogin && (
              <div>
                <label className="block text-neon-green text-sm font-mono mb-2">
                  EMAIL
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="cyber-input w-full px-4 py-3 rounded-lg bg-dark-200 border border-neon-green/30 focus:border-neon-blue text-neon-green placeholder-gray-500"
                  placeholder="Enter email address"
                  required
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                )}
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-neon-green text-sm font-mono mb-2">
                PASSWORD
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="cyber-input w-full pl-10 pr-12 py-3 rounded-lg bg-dark-200 border border-neon-green/30 focus:border-neon-blue text-neon-green placeholder-gray-500"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-neon-green"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            {/* General Error */}
            {errors.general && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-500 text-sm">{errors.general}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="cyber-button w-full py-3 px-6 rounded-lg font-mono font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="loading-spinner w-4 h-4"></div>
                  <span>AUTHENTICATING...</span>
                </div>
              ) : (
                isLogin ? 'ENTER' : 'CREATE ACCOUNT'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-gray-500 font-mono">
            © 2025 Section8
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
