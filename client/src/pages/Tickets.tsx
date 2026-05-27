import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toaster } from "react-hot-toast";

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

const Tickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/tickets`,
        {
          withCredentials: true,
        },
      );
      setTickets(res.data?.tickets || []);
    } catch (error) {
      setError("No active support tickets found.");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchTickets();
  }, []);

  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <span className="bg-[#f8514922] text-[#f85149] border border-[#f8514933] text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1.5"><span className="status-dot status-dot-open"></span>Open</span>;
      case "in-progress":
        return <span className="bg-[#d2992222] text-[#d29922] border border-[#d2992233] text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1.5"><span className="status-dot status-dot-progress"></span>Progress</span>;
      case "resolved":
        return <span className="bg-[#56d36422] text-[#56d364] border border-[#56d36433] text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1.5"><span className="status-dot status-dot-resolved"></span>Resolved</span>;
      default:
        return <span className="bg-gray-800 text-gray-400 text-xs font-semibold px-2.5 py-1 rounded-md">None</span>;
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
    return <span className={`${cls} border text-xs px-2 py-0.5 rounded-full capitalize`}>{priority}</span>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter;
    const matchesSearch =
      searchTerm === "" ||
      ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesPriority && matchesSearch;
  });

  return (
    <div className="min-h-[calc(100-56)] bg-[#0d1117] py-6 sm:py-8">
      <Toaster />
      <div className="container mx-auto px-4 max-w-6xl">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white outfit-font">
              Incident Console
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Submit, track, and monitor active operational tickets
            </p>
          </div>
          <Link to="/create">
            <button className="btn bg-[#238636] hover:bg-[#2ea043] text-white border-none btn-premium flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Create Incident
            </button>
          </Link>
        </div>

        {/* Real-time KPI Metric Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Incidents</div>
            <div className="text-3xl font-bold text-white mt-2 outfit-font flex items-baseline gap-2">
              {tickets.length}
              <span className="text-xs text-gray-500 font-normal">registered</span>
            </div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">In Progress</div>
            <div className="text-3xl font-bold text-[#d29922] mt-2 outfit-font flex items-baseline gap-2">
              {tickets.filter((t) => t.status === "in-progress").length}
              <span className="text-xs text-gray-500 font-normal">under investigation</span>
            </div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Resolved SLA</div>
            <div className="text-3xl font-bold text-[#56d364] mt-2 outfit-font flex items-baseline gap-2">
              {tickets.filter((t) => t.status === "resolved").length}
              <span className="text-xs text-gray-500 font-normal">closed successfully</span>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="bg-[#161b22] border border-[#30363d] p-4 rounded-xl mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <select
                className="select select-bordered bg-[#0d1117] border-[#30363d] text-gray-300 text-sm focus:border-[#58a6ff] focus:outline-none rounded-md"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All States</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
              <select
                className="select select-bordered bg-[#0d1117] border-[#30363d] text-gray-300 text-sm focus:border-[#58a6ff] focus:outline-none rounded-md"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Filter incidents by title or description..."
                className="input input-bordered w-full bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none pl-10 text-sm rounded-md"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="flex flex-col justify-center items-center py-16 gap-3">
            <span className="loading loading-spinner text-[#58a6ff] loading-lg"></span>
            <span className="text-gray-400 text-sm">Querying active operational log...</span>
          </div>
        )}

        {/* Incident List */}
        {!loading && (
          <div className="space-y-4">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket._id}
                className="premium-card p-5 md:p-6"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    
                    {/* Title and Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <Link 
                        to={`/ticket/${ticket._id}`} 
                        className="text-lg font-bold text-white hover:text-[#58a6ff] transition outfit-font"
                      >
                        {ticket.title}
                      </Link>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(ticket.status)}
                        {getPriorityBadge(ticket.priority)}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-400 text-sm line-clamp-2 md:line-clamp-none max-w-4xl">
                      {ticket.description}
                    </p>

                    {/* Related Skills */}
                    {ticket.relatedSkills && ticket.relatedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ticket.relatedSkills.map((skill, index) => (
                          <span
                            key={index}
                            className="bg-[#21262d] text-[#8b949e] text-xs font-semibold px-2 py-0.5 rounded border border-[#30363d] capitalize"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Incident Metadata */}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-gray-500 pt-2">
                      <span>Logged: <strong>{formatDate(ticket.createdAt)}</strong></span>
                      {ticket.assignedTo && (
                        <span className="flex items-center gap-1">
                          🛡️ Assigned: <strong className="text-gray-300 font-semibold">{ticket.assignedTo.name}</strong>
                        </span>
                      )}
                      {ticket.deadline && (
                        <span className="text-[#d29922] flex items-center gap-1 font-medium">
                          ⏱️ SLA Target: <strong>{formatDate(ticket.deadline)}</strong>
                        </span>
                      )}
                      <span>Last Updated: <strong>{formatDate(ticket.updatedAt)}</strong></span>
                    </div>

                    {/* Support Notes */}
                    {ticket.helpfulNotes && (
                      <div className="mt-3 p-3.5 bg-[#161b22] border-l-4 border-[#58a6ff] rounded-r-lg">
                        <p className="text-xs text-gray-300 leading-relaxed">
                          <strong className="text-[#58a6ff]">🤖 AI Assistant Note:</strong> {ticket.helpfulNotes}
                        </p>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty States */}
        {!loading && filteredTickets.length === 0 && tickets.length > 0 && (
          <div className="text-center py-16 bg-[#161b22] border border-[#30363d] rounded-2xl">
            <span className="text-5xl">🔍</span>
            <h3 className="text-xl font-bold text-white mt-4 outfit-font">
              No incidents match your criteria
            </h3>
            <p className="text-gray-400 text-sm mt-2 mb-6 max-w-sm mx-auto">
              We couldn't find any tickets matching your search term, status, or priority filter.
            </p>
            <button
              className="btn btn-sm btn-outline border-[#30363d] text-gray-300 hover:text-white rounded-md"
              onClick={() => {
                setStatusFilter("all");
                setPriorityFilter("all");
                setSearchTerm("");
              }}
            >
              Clear Search Filters
            </button>
          </div>
        )}

        {!loading && filteredTickets.length === 0 && tickets.length === 0 && (
          <div className="text-center py-16 bg-[#161b22] border border-[#30363d] rounded-2xl">
            <span className="text-5xl">🎫</span>
            <h3 className="text-xl font-bold text-white mt-4 outfit-font">
              {error || "No operational logs found"}
            </h3>
            <p className="text-gray-400 text-sm mt-2 mb-6 max-w-md mx-auto">
              Your incident logs are currently empty. If you are experiencing a technical issue, submit a new ticket to run our automated AI triage agent.
            </p>
            <Link to="/create">
              <button className="btn bg-[#238636] hover:bg-[#2ea043] text-white border-none rounded-md btn-premium">
                Submit Your First Incident
              </button>
            </Link>
          </div>
        )}

      </div>
    </div>
  );
};

export default Tickets;
