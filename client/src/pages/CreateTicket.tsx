import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

const CreateTicket = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
  }>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { title?: string; description?: string } = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.trim().length < 5) {
      newErrors.title = "Title must be at least 5 characters long";
    } else if (formData.title.trim().length > 50) {
      newErrors.title = "Title should not exceed 50 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 5) {
      newErrors.description = "Description must be at least 5 characters long";
    } else if (formData.description.trim().length > 200) {
      newErrors.description = "Description should not exceed 200 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/tickets`,
        formData,
        {
          withCredentials: true,
        },
      );

      if (res.status === 201) {
        setFormData({ title: "", description: "" });
        toast.success("Incident logged! AI triage starting...");
        
        // Wait briefly for triage logs
        setTimeout(() => {
          navigate("/");
        }, 1200);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit incident ticket");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100-56)] bg-[#0d1117] py-6 sm:py-8 text-gray-300">
      <Toaster />
      
      {/* Header */}
      <div className="container mx-auto px-4 max-w-2xl mb-6">
        <Link
          to="/"
          className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-[#58a6ff] transition mb-4"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Tickets
        </Link>
        <h1 className="text-3xl font-extrabold text-white outfit-font">
          Submit Incident
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Open a support ticket to trigger our automated AI triage agent
        </p>
      </div>

      {/* Form Card */}
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="premium-card p-6 md:p-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Title */}
            <div className="form-control">
              <div className="flex justify-between items-baseline mb-2">
                <label className="text-sm font-semibold text-gray-300">
                  Incident Title <span className="text-[#ff7b72]">*</span>
                </label>
                <span className="text-xs text-gray-500">
                  {formData.title.length}/50
                </span>
              </div>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Database connection timed out on server start"
                className={`input input-bordered w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm rounded-md ${
                  errors.title ? "border-red-500 focus:border-red-500" : ""
                }`}
                maxLength={50}
                required
              />
              {errors.title && (
                <span className="text-xs text-red-500 mt-1.5 block">{errors.title}</span>
              )}
            </div>

            {/* Description */}
            <div className="form-control">
              <div className="flex justify-between items-baseline mb-2">
                <label className="text-sm font-semibold text-gray-300">
                  Detailed Description <span className="text-[#ff7b72]">*</span>
                </label>
                <span className="text-xs text-gray-500">
                  {formData.description.length}/200
                </span>
              </div>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what occurred, any specific error messages, and steps to reproduce..."
                className={`textarea textarea-bordered h-32 w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm rounded-md resize-none ${
                  errors.description ? "border-red-500 focus:border-red-500" : ""
                }`}
                maxLength={200}
                required
              />
              {errors.description && (
                <span className="text-xs text-red-500 mt-1.5 block">{errors.description}</span>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn flex-1 bg-[#238636] hover:bg-[#2ea043] border-none text-white font-medium rounded-md btn-premium"
              >
                {isSubmitting ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  "Submit Ticket"
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline border-[#30363d] text-gray-300 hover:text-white rounded-md transition"
                onClick={() => setFormData({ title: "", description: "" })}
                disabled={isSubmitting}
              >
                Clear Form
              </button>
            </div>

          </form>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
          <h3 className="text-sm font-bold text-white outfit-font mb-3 flex items-center gap-2">
            <span>💡</span> Tips for Faster Resolution
          </h3>
          <ul className="space-y-2 text-xs text-gray-400">
            <li className="flex items-start gap-2">
              <span className="text-[#56d364]">✓</span>
              <span>Describe the issue precisely using keywords matching technical skills (e.g. react, nodejs, mongodb).</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#56d364]">✓</span>
              <span>Our AI agent analyzes keywords in the description to match your ticket to the most certified moderator.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#56d364]">✓</span>
              <span>High priority indicators will automatically flag critical queues and assign expedited SLA timelines.</span>
            </li>
          </ul>
        </div>

      </div>
    </div>
  );
};

export default CreateTicket;
