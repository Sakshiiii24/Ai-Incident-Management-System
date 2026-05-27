import { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

interface User {
  _id: string;
  name: string;
  email: string;
  role: "user" | "moderator" | "admin";
  skills: string[];
  createdAt: string;
}

interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: "open" | "in-progress" | "resolved";
  priority: "low" | "medium" | "high";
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
  relatedSkills: string[];
  createdAt: string;
  updatedAt: string;
}

const Admin = () => {
  const [activeTab, setActiveTab] = useState<"tickets" | "users">("tickets");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newSkill, setNewSkill] = useState("");

  // Fetch tickets
  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/tickets`,
        {
          withCredentials: true,
        },
      );
      setTickets(res.data?.tickets || []);
    } catch (error) {
      toast.error("Failed to fetch tickets log");
    } finally {
      setLoading(false);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/users`,
        {
          withCredentials: true,
        },
      );
      setUsers(res.data?.users || []);
    } catch (error) {
      toast.error("Failed to retrieve system users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    fetchUsers();
  }, []);

  // Update ticket status
  const updateTicketStatus = async (ticketId: string) => {
    try {
      await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/tickets/update/${ticketId}`,
        {
          withCredentials: true,
        },
      );
      toast.success("Incident resolved successfully!");
      fetchTickets();
    } catch (error) {
      toast.error("Failed to update incident status");
    }
  };

  // Update user role
  const updateUserRole = async (userId: string, role: string) => {
    try {
      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/${userId}/role`,
        { role },
        {
          withCredentials: true,
        },
      );
      toast.success("User privilege level updated!");
      fetchUsers();
    } catch (error) {
      toast.error("Unauthorized to change user roles");
    }
  };

  // Update user skills
  const updateUserSkills = async (userId: string, skills: string[]) => {
    try {
      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/${userId}/skills`,
        { skills },
        {
          withCredentials: true,
        },
      );
      toast.success("Moderator skills logs updated!");
      fetchUsers();
      
      // Update editing user local state if open
      if (editingUser && editingUser._id === userId) {
        setEditingUser({ ...editingUser, skills });
      }
    } catch (error) {
      toast.error("Failed to update skills roster");
    }
  };

  const addSkillToUser = (user: User, skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !user.skills.includes(trimmed)) {
      const updatedSkills = [...user.skills, trimmed];
      updateUserSkills(user._id, updatedSkills);
    }
  };

  const removeSkillFromUser = (user: User, skillToRemove: string) => {
    const updatedSkills = user.skills.filter(
      (skill) => skill !== skillToRemove,
    );
    updateUserSkills(user._id, updatedSkills);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <span className="bg-[#f8514922] text-[#f85149] border border-[#f8514933] text-xs font-semibold px-2 py-0.5 rounded-md">Open</span>;
      case "in-progress":
        return <span className="bg-[#d2992222] text-[#d29922] border border-[#d2992233] text-xs font-semibold px-2 py-0.5 rounded-md">In Progress</span>;
      case "resolved":
        return <span className="bg-[#56d36422] text-[#56d364] border border-[#56d36433] text-xs font-semibold px-2 py-0.5 rounded-md">Resolved</span>;
      default:
        return <span className="bg-gray-800 text-gray-400 text-xs px-2 py-0.5 rounded-md">None</span>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <span className="bg-[#ff7b7222] text-[#ff7b72] border border-[#ff7b7233] text-xs font-semibold px-2 py-0.5 rounded-md uppercase tracking-wider">Admin</span>;
      case "moderator":
        return <span className="bg-[#d2992222] text-[#d29922] border border-[#d2992233] text-xs font-semibold px-2 py-0.5 rounded-md uppercase tracking-wider">Moderator</span>;
      default:
        return <span className="bg-[#58a6ff22] text-[#58a6ff] border border-[#58a6ff33] text-xs font-semibold px-2 py-0.5 rounded-md uppercase tracking-wider">User</span>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-[calc(100-56)] bg-[#0d1117] py-6 sm:py-8 text-gray-200">
      <Toaster />
      
      {/* Header */}
      <div className="container mx-auto px-4 max-w-6xl mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white outfit-font">
              Incident Management Console
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Analyze triage flows, assign support tasks, and manage operations Roster
            </p>
          </div>
          
          {/* Tabs */}
          <div className="flex bg-[#161b22] border border-[#30363d] p-1.5 rounded-lg text-sm font-medium">
            <button
              className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition ${
                activeTab === "tickets" ? "bg-[#21262d] text-white" : "text-gray-400 hover:text-white"
              }`}
              onClick={() => setActiveTab("tickets")}
            >
              💼 Incidents ({tickets.length})
            </button>
            <button
              className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition ${
                activeTab === "users" ? "bg-[#21262d] text-white" : "text-gray-400 hover:text-white"
              }`}
              onClick={() => setActiveTab("users")}
            >
              🛡️ Team Roster ({users.length})
            </button>
          </div>
        </div>
      </div>

      {loading && tickets.length === 0 && (
        <div className="flex flex-col justify-center items-center py-20 gap-3">
          <span className="loading loading-spinner text-[#58a6ff] loading-lg"></span>
          <span className="text-gray-400 text-sm">Querying active operational metrics...</span>
        </div>
      )}

      {/* Tickets Tab */}
      {activeTab === "tickets" && !loading && (
        <div className="container mx-auto px-4 max-w-6xl space-y-6">
          
          {/* KPI Analytics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Unassigned Incidents</div>
              <div className="text-3xl font-bold text-[#f85149] mt-2 outfit-font">
                {tickets.filter((t) => !t.assignedTo && t.status === "open").length}
                <span className="text-xs text-gray-500 font-normal ml-2">critical queue</span>
              </div>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Outages</div>
              <div className="text-3xl font-bold text-[#ff7b72] mt-2 outfit-font">
                {tickets.filter((t) => t.priority === "high" && t.status !== "resolved").length}
                <span className="text-xs text-gray-500 font-normal ml-2">high priority</span>
              </div>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Triage SLA</div>
              <div className="text-3xl font-bold text-[#56d364] mt-2 outfit-font">
                {tickets.length > 0 ? Math.round((tickets.filter(t => t.status === "resolved").length / tickets.length) * 100) : 0}%
                <span className="text-xs text-gray-500 font-normal ml-2">resolution rate</span>
              </div>
            </div>
          </div>

          {/* Tickets Log Grid */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full text-left text-sm">
                <thead>
                  <tr className="bg-[#0d1117] border-b border-[#30363d] text-gray-400 font-semibold">
                    <th className="p-4">Incident Log / Description</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Assigned To</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Logged Time</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#30363d]">
                  {tickets.map((ticket) => (
                    <tr key={ticket._id} className="hover:bg-[#21262d] transition border-b border-[#21262d]">
                      <td className="p-4">
                        <div className="font-bold text-white text-base hover:underline cursor-pointer">
                          {ticket.title}
                        </div>
                        <div className="text-xs text-gray-400 max-w-xs truncate mt-0.5">
                          {ticket.description}
                        </div>
                        {ticket.relatedSkills && ticket.relatedSkills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {ticket.relatedSkills.map((s, idx) => (
                              <span key={idx} className="bg-[#21262d] text-xs px-1.5 py-0.5 border border-[#30363d] rounded text-gray-400 capitalize">{s}</span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-gray-300">
                        <div className="font-semibold text-white">{ticket.createdBy?.name || "Customer"}</div>
                        <div className="text-xs text-gray-500">{ticket.createdBy?.email}</div>
                      </td>
                      <td className="p-4 text-gray-300">
                        {ticket.assignedTo ? (
                          <div>
                            <div className="font-semibold text-white">{ticket.assignedTo.name}</div>
                            <div className="text-xs text-[#d29922] font-semibold">Staff Assigned</div>
                          </div>
                        ) : (
                          <span className="text-gray-500 italic text-xs">Unassigned</span>
                        )}
                      </td>
                      <td className="p-4">
                        {getStatusBadge(ticket.status)}
                      </td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 font-bold rounded-full border capitalize ${
                          ticket.priority === "high"
                            ? "bg-[#f8514911] text-[#ff7b72] border-[#f8514933]"
                            : ticket.priority === "medium"
                              ? "bg-[#d2992211] text-[#c9d1d9] border-[#d2992233]"
                              : "bg-gray-800 text-gray-400 border-gray-700"
                        }`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-gray-500">
                        {formatDate(ticket.createdAt)}
                      </td>
                      <td className="p-4 text-center">
                        {ticket.status !== "resolved" ? (
                          <button
                            onClick={() => updateTicketStatus(ticket._id)}
                            className="btn btn-xs bg-[#238636] hover:bg-[#2ea043] border-none text-white rounded-md"
                          >
                            Resolve
                          </button>
                        ) : (
                          <span className="text-[#56d364] text-xs font-semibold">✓ Closed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {tickets.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-gray-500 italic">
                        No active support tickets available inside this queue.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && !loading && (
        <div className="container mx-auto px-4 max-w-6xl space-y-6">
          
          {/* User Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Moderators Active</div>
              <div className="text-3xl font-bold text-[#d29922] mt-2 outfit-font">
                {users.filter((u) => u.role === "moderator").length}
                <span className="text-xs text-gray-500 font-normal ml-2">specialists assigned</span>
              </div>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">System Administrators</div>
              <div className="text-3xl font-bold text-[#ff7b72] mt-2 outfit-font">
                {users.filter((u) => u.role === "admin").length}
                <span className="text-xs text-gray-500 font-normal ml-2">owners</span>
              </div>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Registered Roster</div>
              <div className="text-3xl font-bold text-white mt-2 outfit-font">
                {users.length}
                <span className="text-xs text-gray-500 font-normal ml-2">users log</span>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full text-left text-sm">
                <thead>
                  <tr className="bg-[#0d1117] border-b border-[#30363d] text-gray-400 font-semibold">
                    <th className="p-4">User Details</th>
                    <th className="p-4">Access Level</th>
                    <th className="p-4">Technical Skills Roster</th>
                    <th className="p-4">Joined Date</th>
                    <th className="p-4 text-center">Roster Management Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#30363d]">
                  {users.map((user) => (
                    <tr key={user._id} className="hover:bg-[#21262d] transition border-b border-[#21262d]">
                      <td className="p-4">
                        <div className="font-bold text-white text-base">{user.name}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{user.email}</div>
                      </td>
                      <td className="p-4">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {user.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="bg-[#21262d] text-[#8b949e] border border-[#30363d] text-xs font-medium px-2 py-0.5 rounded capitalize"
                            >
                              {skill}
                            </span>
                          ))}
                          {user.skills.length === 0 && (
                            <span className="text-gray-500 text-xs italic">No skills cataloged</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-xs text-gray-500">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center items-center gap-2.5">
                          {/* Role Selection Dropdown */}
                          <select
                            value={user.role}
                            onChange={(e) => updateUserRole(user._id, e.target.value)}
                            className="select select-xs bg-[#0d1117] border-[#30363d] text-gray-300 text-xs focus:border-[#58a6ff] focus:outline-none rounded-md"
                          >
                            <option value="user">User</option>
                            <option value="moderator">Moderator</option>
                            <option value="admin">Admin</option>
                          </select>
                          
                          <button
                            className="btn btn-xs btn-outline border-[#30363d] text-[#58a6ff] hover:bg-[#58a6ff] hover:text-white rounded-md"
                            onClick={() => setEditingUser(user)}
                          >
                            Skills Roster
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Skills Management Modal */}
      {editingUser && (
        <div className="modal modal-open">
          <div className="modal-box bg-[#161b22] border border-[#30363d] text-gray-200 max-w-xl rounded-xl">
            <h3 className="font-bold text-xl text-white mb-2 outfit-font">
              Configure Roster Skills
            </h3>
            <p className="text-gray-400 text-xs mb-4">
              Manage technical certifications for <strong className="text-white">{editingUser.name}</strong>. The AI agent uses these fields to route incoming support incidents.
            </p>

            {/* Current Skills list */}
            <div className="mb-5 bg-[#0d1117] border border-[#21262d] p-4 rounded-lg">
              <label className="label p-0 mb-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Currently Assigned Skills:
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                {editingUser.skills.map((skill, index) => (
                  <div key={index} className="bg-[#21262d] border border-[#30363d] text-xs font-semibold text-[#c9d1d9] px-2.5 py-1 rounded-md flex items-center gap-1.5 capitalize">
                    {skill}
                    <button
                      className="text-gray-500 hover:text-[#ff7b72] transition"
                      onClick={() => removeSkillFromUser(editingUser, skill)}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {editingUser.skills.length === 0 && (
                  <span className="text-gray-500 text-xs italic">
                    No active skills allocated.
                  </span>
                )}
              </div>
            </div>

            {/* Add New Skill */}
            <div className="mb-6">
              <label className="label p-0 mb-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Add Technical Skill:</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="input input-bordered flex-1 bg-[#0d1117] border-[#30363d] text-white focus:border-[#58a6ff] focus:outline-none placeholder:text-gray-600 text-sm rounded-md"
                  placeholder="e.g. react, nodejs, python..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      addSkillToUser(editingUser, newSkill);
                      setNewSkill("");
                    }
                  }}
                />
                <button
                  className="btn bg-[#238636] hover:bg-[#2ea043] border-none text-white rounded-md btn-premium"
                  onClick={() => {
                    addSkillToUser(editingUser, newSkill);
                    setNewSkill("");
                  }}
                >
                  Add
                </button>
              </div>
            </div>

            <div className="modal-action border-t border-[#21262d] pt-4">
              <button
                className="btn btn-sm btn-outline border-[#30363d] text-gray-300 hover:text-white rounded-md"
                onClick={() => {
                  setEditingUser(null);
                  setNewSkill("");
                }}
              >
                Close Panel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
