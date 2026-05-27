import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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
    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match!");
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/register`,
        formData,
        {
          withCredentials: true,
        },
      );
      
      if (res.status === 201) {
        localStorage.setItem("token", res.data?.token);
        localStorage.setItem("name", res.data?.name);
        localStorage.setItem("role", res.data?.role);
        localStorage.setItem("email", res.data?.email);
        toast.success("Account created successfully!");
        
        setTimeout(() => {
          navigate("/");
        }, 600);
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        toast.error("Too many registration attempts. Try again later.");
      } else {
        toast.error(error.response?.data?.message || "Registration failed. Email might already exist.");
      }
    } finally {
      setLoading(false);
    }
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
          <p className="text-gray-400 text-sm mt-1">Join the Incident Management Workspace</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium text-gray-300">Full Name</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Sarah Jenkins"
              className="input input-bordered w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm"
              required
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium text-gray-300">Email Address</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="sarah@company.com"
              className="input input-bordered w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm"
              required
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium text-gray-300">Password</span>
            </label>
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

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium text-gray-300">Confirm Password</span>
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className="input input-bordered w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm"
              required
            />
          </div>

          <div className="form-control mt-2">
            <label className="cursor-pointer label justify-start space-x-3">
              <input
                type="checkbox"
                className="checkbox checkbox-primary checkbox-sm border-[#30363d] rounded-md bg-[#0d1117]"
                required
              />
              <span className="label-text text-gray-400 text-xs">
                I agree to the{" "}
                <a href="#" className="text-[#58a6ff] hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-[#58a6ff] hover:underline">
                  Privacy Policy
                </a>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-block bg-[#1f6feb] hover:bg-[#388bfd] text-white font-medium border-none mt-6 rounded-md btn-premium"
          >
            {loading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="divider border-[#21262d] my-6 text-gray-500 text-xs">Already registered?</div>

        <div className="text-center">
          <p className="text-gray-400 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-[#58a6ff] hover:underline font-semibold">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
