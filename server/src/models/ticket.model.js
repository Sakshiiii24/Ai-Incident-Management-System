import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({
  title: String,
  description: String,
  status: {
    type: String,
    default: "open",
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  priority: {
    type: String,
    default: "medium",
  },
  deadline: Date,
  helpfulNotes: String,
  relatedSkills: [String],
}, { timestamps: true });

import { mockTicketDb } from "../lib/mockDb.js";

const MongooseTicket = mongoose.model("Ticket", ticketSchema);

export const Ticket = new Proxy(MongooseTicket, {
  get(target, prop) {
    if (global.useMockDb) {
      return mockTicketDb[prop];
    }
    return target[prop];
  }
});

