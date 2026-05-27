import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: "open" | "in-progress" | "resolved";
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
  priority: "low" | "medium" | "high" | "urgent";
  deadline?: string;
  helpfulNotes?: string;
  relatedSkills: string[];
  createdAt: string;
  updatedAt: string;
}

const Ticket = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const deleteTicket = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this support incident?")) return;

    try {
      const res = await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/api/tickets/${id}`,
        {
          withCredentials: true,
        },
      );
      if (res.status === 200) {
        toast.success("Incident record deleted successfully");
        setTimeout(() => {
          navigate("/");
        }, 600);
      }
    } catch (error) {
      toast.error("Failed to delete incident record");
    }
  };

  const fetchTicket = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/tickets/${id}`,
        {
          withCredentials: true,
        },
      );
      setTicket(res.data?.ticket);
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to fetch incident details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTicket();
    }
  }, [id]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <span className="bg-[#f8514922] text-[#f85149] border border-[#f8514933] text-xs font-semibold px-3 py-1 rounded-md">Open</span>;
      case "in-progress":
        return <span className="bg-[#d2992222] text-[#d29922] border border-[#d2992233] text-xs font-semibold px-3 py-1 rounded-md">In Progress</span>;
      case "resolved":
        return <span className="bg-[#56d36422] text-[#56d364] border border-[#56d36433] text-xs font-semibold px-3 py-1 rounded-md">Resolved</span>;
      default:
        return <span className="bg-gray-800 text-gray-400 text-xs px-3 py-1 rounded-md">None</span>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const priorityClasses = {
      low: "bg-gray-800 text-gray-400 border-gray-700",
      medium: "bg-[#d2992211] text-[#c9d1d9] border-[#d2992233]",
      high: "bg-[#f8514911] text-[#ff7b72] border-[#f8514933]",
      urgent: "bg-[#f8514922] text-[#ff7b72] border-[#f85149] border-dashed animate-pulse",
    };
    const cls = priorityClasses[priority as keyof typeof priorityClasses] || "bg-gray-800 text-gray-400";
    return <span className={`${cls} border text-xs px-3 py-1 rounded-md capitalize font-semibold`}>{priority} Priority</span>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100-56)] bg-[#0d1117] flex flex-col items-center justify-center gap-3">
        <span className="loading loading-spinner text-[#58a6ff] loading-lg"></span>
        <span className="text-gray-400 text-sm">Querying incident details logs...</span>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-[calc(100-56)] bg-[#0d1117] flex items-center justify-center p-4">
        <div className="text-center bg-[#161b22] border border-[#30363d] p-8 rounded-xl max-w-sm">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h3 className="text-xl font-bold text-white mb-2 outfit-font">Incident Not Found</h3>
          <p className="text-gray-400 text-sm mb-6">
            {error || "We couldn't retrieve the logs for this incident. It may have been deleted."}
          </p>
          <button onClick={() => navigate("/")} className="btn bg-[#1f6feb] hover:bg-[#388bfd] text-white border-none rounded-md btn-premium w-full">
            Back to Console
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100-56)] bg-[#0d1117] py-6 sm:py-8 text-gray-300">
      <Toaster />
      <div className="container mx-auto px-4 max-w-5xl">
        
        {/* Back navigation */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-[#58a6ff] transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
        </div>

        {/* Title details */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6 border-b border-[#21262d] pb-6">
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">INCIDENT LOGS / #{ticket._id}</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white outfit-font">
              {ticket.title}
            </h1>
          </div>
          <div className="flex gap-2.5">
            {getStatusBadge(ticket.status)}
            {getPriorityBadge(ticket.priority)}
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Detailed logs */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Description */}
            <div className="bg-[#161b22] border border-[#30363d] p-6 rounded-xl">
              <h3 className="text-lg font-bold text-white mb-3 outfit-font">Description</h3>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>

            {/* AI support notes */}
            {ticket.helpfulNotes && (
              <div className="bg-[#161b22] border border-[#30363d] p-6 rounded-xl border-l-4 border-l-[#58a6ff]">
                <h3 className="text-lg font-bold text-white mb-3 outfit-font flex items-center gap-2">
                  <span>🤖</span> AI Assistant Triage Summary
                </h3>
                <div className="bg-[#0d1117] border border-[#21262d] p-4 rounded-lg">
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {ticket.helpfulNotes}
                  </p>
                </div>
              </div>
            )}

            {/* Related Certified Skills */}
            {ticket.relatedSkills && ticket.relatedSkills.length > 0 && (
              <div className="bg-[#161b22] border border-[#30363d] p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-3 outfit-font">Certified Skills Required</h3>
                <div className="flex flex-wrap gap-2">
                  {ticket.relatedSkills.map((skill, index) => (
                    <span 
                      key={index} 
                      className="bg-[#21262d] text-[#8b949e] border border-[#30363d] text-xs font-semibold px-2.5 py-1 rounded-md capitalize"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - metadata & team assignments */}
          <div className="space-y-6">
            
            {/* Customer information */}
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-3 outfit-font uppercase tracking-wider text-gray-400">Reporter</h3>
              <div>
                <div className="font-bold text-white">{ticket.createdBy?.name || "Customer"}</div>
                <div className="text-xs text-gray-500 mt-0.5">{ticket.createdBy?.email}</div>
              </div>
            </div>

            {/* Assingment Status */}
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-3 outfit-font uppercase tracking-wider text-gray-400">Moderator Assigned</h3>
              {ticket.assignedTo ? (
                <div>
                  <div className="font-bold text-[#d29922]">{ticket.assignedTo.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{ticket.assignedTo.email}</div>
                </div>
              ) : (
                <div className="text-gray-500 italic text-sm">
                  Unassigned
                </div>
              )}
            </div>

            {/* SLA Timeline */}
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-4 outfit-font uppercase tracking-wider text-gray-400">Timeline Metrics</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-start border-b border-[#21262d] pb-2">
                  <span className="text-gray-500">Created:</span>
                  <span className="text-right text-gray-300 font-medium text-xs">{formatDate(ticket.createdAt)}</span>
                </div>
                <div className="flex justify-between items-start border-b border-[#21262d] pb-2">
                  <span className="text-gray-500">Updated:</span>
                  <span className="text-right text-gray-300 font-medium text-xs">{formatDate(ticket.updatedAt)}</span>
                </div>
                {ticket.deadline && (
                  <div className="flex justify-between items-start">
                    <span className="text-[#d29922]">SLA Target:</span>
                    <span className="text-right text-[#d29922] font-semibold text-xs">{formatDate(ticket.deadline)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions Panel */}
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-3 outfit-font uppercase tracking-wider text-gray-400">Console Actions</h3>
              <button
                className="btn btn-sm btn-block bg-[#f85149] hover:bg-[#da3633] text-white border-none rounded-md"
                onClick={() => deleteTicket(ticket._id)}
              >
                Delete Incident Log
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Ticket;
