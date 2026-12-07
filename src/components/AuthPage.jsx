import React, { useState } from "react";
import { Scale, Mail, Lock, User, Shield, ArrowRight, Eye, EyeOff } from "lucide-react";
import { toast } from "react-hot-toast";
import { authService } from "../services/api";

export default function AuthPage({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = isRegister
        ? await authService.register({ full_name: fullName, email, password, role })
        : await authService.login({ email, password });

      localStorage.setItem("taskflow_token", data.access_token);
      localStorage.setItem("taskflow_user", JSON.stringify(data.user));
      toast.success(`Welcome, ${data.user.full_name}!`);
      onAuthSuccess(data.user);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-cream-200 overflow-hidden">
        <div className="bg-forest-800 px-8 py-7 text-center text-white">
          <div className="w-12 h-12 rounded-xl bg-gold-500 text-forest-900 flex items-center justify-center mx-auto mb-3 shadow-sm">
            <Scale className="w-6 h-6 stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Task<span className="text-gold-400">Flow</span>
          </h1>
          <p className="text-xs uppercase tracking-widest text-forest-100/75 mt-1">
            Vaultix Legal & Tech Pvt. Ltd.
          </p>
        </div>

        <div className="grid grid-cols-2 border-b border-cream-200 bg-cream-50">
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            className={`py-3.5 text-sm font-semibold transition-colors ${
              !isRegister
                ? "text-forest-900 border-b-2 border-gold-500 bg-white"
                : "text-slate-500 hover:text-forest-800"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            className={`py-3.5 text-sm font-semibold transition-colors ${
              isRegister
                ? "text-forest-900 border-b-2 border-gold-500 bg-white"
                : "text-slate-500 hover:text-forest-800"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rutuja Deshmukh"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-forest-800"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
              Work Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@vaultix.in"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-forest-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-11 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-forest-800"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-forest-800"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                Account Role
              </label>
              <div className="relative">
                <Shield className="w-4 h-4 text-gold-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-forest-800"
                >
                  <option value="member">Team Member (Own Tasks Only)</option>
                  <option value="admin">Admin (All People & Full Access)</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-sm font-semibold shadow-sm transition-all disabled:opacity-50"
          >
            <span>
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create Account"
                : "Sign In"}
            </span>
            <ArrowRight className="w-4 h-4 text-gold-400" />
          </button>
        </form>
      </div>
    </div>
  );
}
