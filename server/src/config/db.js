import mongoose from "mongoose";

export const connectDB = async () => {
  const { MONGO_URI } = process.env;
  
  if (!MONGO_URI || MONGO_URI === "DATABASE_URL" || MONGO_URI.trim() === "") {
    console.warn("⚠️  [DATABASE] No MONGO_URI provided in environment.");
    console.warn("🚀  [MOCK MODE] Database fallback enabled: Server is running in In-Memory Mock/Demo Mode! 🎫");
    global.useMockDb = true;
    return;
  }

  try {
    // Disable Mongoose commands buffering to prevent hanging on network failure
    mongoose.set('bufferCommands', false);
    
    console.log("🔌  [DATABASE] Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000 // fail fast in 5 seconds
    });
    console.log("✅  [DATABASE] Connected to MongoDB successfully...!!");
    global.useMockDb = false;
  } catch (err) {
    console.error("❌  [DATABASE] Connection failed:", err.message);
    console.warn("🚀  [MOCK MODE] Fallback enabled: Server is running in In-Memory Mock/Demo Mode! 🎫");
    global.useMockDb = true;
  }
};
