import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// Pre-seeded passwords
const ADMIN_PASS = bcrypt.hashSync("admin123", 10);
const MOD_PASS = bcrypt.hashSync("moderator123", 10);
const USER_PASS = bcrypt.hashSync("user123", 10);

// In-memory collections
export const mockUsers = [
  {
    _id: "65c3a1111111111111111111",
    name: "Sarah Jenkins (Admin)",
    email: "admin@ticketpilot.com",
    password: ADMIN_PASS,
    role: "admin",
    skills: ["management", "operations", "triage", "javascript", "nodejs"],
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "65c3a2222222222222222222",
    name: "Alex Rivera (UI/UX Moderator)",
    email: "alex.frontend@ticketpilot.com",
    password: MOD_PASS,
    role: "moderator",
    skills: ["javascript", "react", "css", "html", "vite", "tailwind"],
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "65c3a3333333333333333333",
    name: "David Chen (Core Platform Moderator)",
    email: "david.backend@ticketpilot.com",
    password: MOD_PASS,
    role: "moderator",
    skills: ["nodejs", "mongodb", "express", "python", "docker", "aws"],
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "65c3a4444444444444444444",
    name: "Alice Smith (Customer)",
    email: "alice@customer.com",
    password: USER_PASS,
    role: "user",
    skills: [],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "65c3a5555555555555555555",
    name: "Bob Johnson (Customer)",
    email: "bob@customer.com",
    password: USER_PASS,
    role: "user",
    skills: [],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

export const mockTickets = [
  {
    _id: "65c3b1111111111111111111",
    title: "Production Login System Outage - CORS Blocked",
    description: "Attempting to login from production throws CORS preflight check failed. Users are seeing blank page after submitting credentials.",
    status: "in-progress",
    createdBy: "65c3a4444444444444444444", // Alice
    assignedTo: "65c3a2222222222222222222", // Alex
    priority: "high",
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    helpfulNotes: "Check if the frontend port has CORS mapping in server.js. Ensure response headers include access-control-allow-origin.",
    relatedSkills: ["javascript", "react", "css"],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "65c3b2222222222222222222",
    title: "Database connection timeout during peak hours",
    description: "Server log indicates MongoTimeoutError: Server selection timed out after 30000ms. Occurs when active ticket count crosses 500.",
    status: "open",
    createdBy: "65c3a4444444444444444444", // Alice
    assignedTo: null,
    priority: "high",
    deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    helpfulNotes: "The AI agent identified nodejs and mongodb as high matches. Moderator should check backend mongoose pool size connection parameters.",
    relatedSkills: ["nodejs", "mongodb"],
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "65c3b3333333333333333333",
    title: "CSS padding misaligned on Admin dashboard metrics card",
    description: "In mobile layout, the KPI count cards are wrapping unevenly and the overflow hides the bottom margin.",
    status: "resolved",
    createdBy: "65c3a5555555555555555555", // Bob
    assignedTo: "65c3a2222222222222222222", // Alex
    priority: "low",
    deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    helpfulNotes: "Fixed padding by introducing responsive grid metrics card container, shifting from md:grid-cols-4 to md:grid-cols-3.",
    relatedSkills: ["css", "tailwind"],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

// Helper to populate user details
function populateTicket(ticket) {
  if (!ticket) return null;
  const t = { ...ticket };
  if (t.createdBy && typeof t.createdBy === "string") {
    t.createdBy = mockUsers.find(u => u._id.toString() === t.createdBy.toString()) || { _id: t.createdBy, name: "Customer", email: "customer@example.com" };
  }
  if (t.assignedTo && typeof t.assignedTo === "string") {
    t.assignedTo = mockUsers.find(u => u._id.toString() === t.assignedTo.toString()) || { _id: t.assignedTo, name: "Agent", email: "agent@example.com" };
  }
  return t;
}

// Chainable mock mongoose query emulating mongoose model queries
class MockQuery {
  constructor(data) {
    this.data = data;
  }
  sort() { return this; }
  skip() { return this; }
  limit() { return this; }
  select() { return this; }
  populate() { return this; }
  
  then(onfulfilled, onrejected) {
    return Promise.resolve(this.data).then(onfulfilled, onrejected);
  }
  catch(onrejected) {
    return Promise.resolve(this.data).catch(onrejected);
  }
}

// Mock User DB Operations
export const mockUserDb = {
  findOne(query) {
    const email = query.email;
    const user = mockUsers.find(u => u.email === email);
    if (!user) return new MockQuery(null);
    const instance = wrapUserInstance(user);
    return new MockQuery(instance);
  },
  create(data) {
    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
      name: data.name,
      email: data.email,
      password: bcrypt.hashSync(data.password || "password123", 10),
      role: data.role || "user",
      skills: data.skills || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockUsers.push(newUser);
    return Promise.resolve(wrapUserInstance(newUser));
  },
  find() {
    return new MockQuery(mockUsers);
  },
  countDocuments() {
    return new MockQuery(mockUsers.length);
  },
  findById(id) {
    const user = mockUsers.find(u => u._id.toString() === id.toString());
    if (!user) return new MockQuery(null);
    return new MockQuery(wrapUserInstance(user));
  },
  findByIdAndUpdate(id, update, options) {
    const user = mockUsers.find(u => u._id.toString() === id.toString());
    if (user) {
      if (update.role) user.role = update.role;
      if (update.skills) user.skills = update.skills;
      user.updatedAt = new Date().toISOString();
      return new MockQuery(wrapUserInstance(user));
    }
    return new MockQuery(null);
  }
};

// Mock Ticket DB Operations
export const mockTicketDb = {
  create(data) {
    const newTicket = {
      _id: new mongoose.Types.ObjectId().toString(),
      title: data.title,
      description: data.description,
      status: "open",
      createdBy: data.createdBy,
      assignedTo: null,
      priority: "medium",
      helpfulNotes: "",
      relatedSkills: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockTickets.push(newTicket);
    return Promise.resolve(populateTicket(newTicket));
  },
  find(filter = {}) {
    let tickets = [...mockTickets];
    if (filter.createdBy) {
      tickets = tickets.filter(t => {
        const creatorId = t.createdBy?._id || t.createdBy;
        return creatorId.toString() === filter.createdBy.toString();
      });
    }
    const populated = tickets.map(t => populateTicket(t));
    return new MockQuery(populated);
  },
  findOne(filter = {}) {
    const ticket = mockTickets.find(t => {
      let match = true;
      if (filter._id) {
        match = match && t._id.toString() === filter._id.toString();
      }
      if (filter.createdBy) {
        const creatorId = t.createdBy?._id || t.createdBy;
        match = match && creatorId.toString() === filter.createdBy.toString();
      }
      return match;
    });
    return new MockQuery(ticket ? populateTicket(ticket) : null);
  },
  findById(id) {
    const ticket = mockTickets.find(t => t._id.toString() === id.toString());
    return new MockQuery(ticket ? populateTicket(ticket) : null);
  },
  findByIdAndDelete(id) {
    const idx = mockTickets.findIndex(t => t._id.toString() === id.toString());
    if (idx !== -1) {
      const deleted = mockTickets.splice(idx, 1)[0];
      return Promise.resolve(populateTicket(deleted));
    }
    return Promise.resolve(null);
  },
  findByIdAndUpdate(id, update, options) {
    const ticket = mockTickets.find(t => t._id.toString() === id.toString());
    if (ticket) {
      if (update.status) ticket.status = update.status;
      if (update.assignedTo) ticket.assignedTo = update.assignedTo;
      if (update.priority) ticket.priority = update.priority;
      if (update.helpfulNotes !== undefined) ticket.helpfulNotes = update.helpfulNotes;
      if (update.deadline) ticket.deadline = update.deadline;
      if (update.relatedSkills) ticket.relatedSkills = update.relatedSkills;
      ticket.updatedAt = new Date().toISOString();
      return new MockQuery(populateTicket(ticket));
    }
    return new MockQuery(null);
  }
};

// Wrap User to add instance helper methods identical to Mongoose Document methods
function wrapUserInstance(user) {
  if (!user) return null;
  const instance = { ...user };
  instance.generateToken = function() {
    return jwt.sign(
      {
        id: user._id,
        role: user.role,
        email: user.email,
      },
      process.env.JWT_SECRET || "ticket_pilot_secret_key_123"
    );
  };
  instance.matchPassword = function(pw) {
    return bcrypt.compare(pw, user.password);
  };
  return instance;
}
