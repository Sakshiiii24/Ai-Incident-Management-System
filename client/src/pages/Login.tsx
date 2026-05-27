import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/login`,
        formData,
        {
          withCredentials: true,
        },
      );

      if (res.status === 200) {
        setFormData({
          email: "",
          password: "",
        });
        localStorage.setItem("token", res.data?.token);
        localStorage.setItem("role", res.data?.role);
        localStorage.setItem("name", res.data?.name);
        localStorage.setItem("email", res.data?.email);
        toast.success("Welcome back!");
        
        // Wait a split second for toast before navigating
        setTimeout(() => {
          if (res.data?.role === "admin" || res.data?.role === "moderator") {
            navigate("/admin");
          } else {
            navigate("/");
          }
        }, 600);
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        toast.error("Too many login requests. Please try again later.");
      } else {
        toast.error(error.response?.data?.message || "Invalid email or password");
      }
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Auto-fill Helper
  const handleQuickLogin = (email: string, role: string) => {
    let password = "user123";
    if (role === "admin") password = "admin123";
    if (role === "moderator") password = "moderator123";

    setFormData({ email, password });
    toast.success(`Loaded credentials for ${role.toUpperCase()}`);
  };

  return (
    <div className="min-h-[calc(100-56)] bg-[#0d1117] flex items-center justify-center p-4">
      <Toaster />
      <div className="w-full max-w-md premium-card p-6 md:p-8">
        <div className="text-center mb-6">
          <span className="text-4xl">🎟️</span>
          <h1 className="text-3xl font-extrabold text-white outfit-font mt-2">
            Ticket <span className="text-[#58a6ff]">Pilot</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">Enterprise AI support & incident logs</p>
        </div>

        {/* Quick Login Section */}
        <div className="mb-6 p-4 bg-[#161b22] border border-[#30363d] rounded-lg">
          <span className="text-xs font-semibold text-[#58a6ff] uppercase tracking-wider block mb-2">
            ⚡ Quick Demo Logins (Mock Mode Enabled)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin("admin@ticketpilot.com", "admin")}
              className="btn btn-xs btn-outline border-[#30363d] text-[#ff7b72] hover:bg-[#ff7b72] hover:text-white"
            >
              Admin
            </button>
            <button
              onClick={() => handleQuickLogin("alex.frontend@ticketpilot.com", "moderator")}
              className="btn btn-xs btn-outline border-[#30363d] text-[#d29922] hover:bg-[#d29922] hover:text-white"
            >
              Moderator
            </button>
            <button
              onClick={() => handleQuickLogin("alice@customer.com", "customer")}
              className="btn btn-xs btn-outline border-[#30363d] text-[#58a6ff] hover:bg-[#58a6ff] hover:text-white"
            >
              Customer
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium text-gray-300">Email Address</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@company.com"
              className="input input-bordered w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm"
              required
            />
          </div>

          <div className="form-control">
            <div className="flex justify-between items-center">
              <label className="label">
                <span className="label-text font-medium text-gray-300">Password</span>
              </label>
              <a href="#" className="text-xs text-[#58a6ff] hover:underline">
                Forgot password?
              </a>
            </div>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="input input-bordered w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-block bg-[#1f6feb] hover:bg-[#388bfd] text-white font-medium border-none mt-6 rounded-md btn-premium"
          >
            {loading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="divider border-[#21262d] my-6 text-gray-500 text-xs">New to the platform?</div>

        <div className="text-center">
          <p className="text-gray-400 text-sm">
            Don't have an account yet?{" "}
            <Link to="/register" className="text-[#58a6ff] hover:underline font-semibold">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
