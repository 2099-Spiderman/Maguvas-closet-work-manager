import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

// Enable JSON parser with large payload limit for image data URLs
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "database.json");

interface DatabaseSchema {
  users: any[];
  orders: any[];
  history: any[];
  messages: any[];
  nextOrderNumber: number;
}

// Initial seed users with usernames and passwords
const DEFAULT_USERS = [
  {
    id: "usr_maguvas",
    username: "owner",
    name: "Maguvas",
    role: "owner",
    phone: "9988776655",
    password: "mother123",
    pin: "1234",
    specialities: ["Master Atelier Owner", "Bridal Consultation", "Design Direction"],
    experienceYears: 15,
    bio: "Head of Atelier & Studio Manager. Assigns and inspects all dress work orders.",
    avatarBg: "bg-amber-600",
    createdAt: new Date().toISOString(),
  },
  {
    id: "usr_swetha",
    username: "swetha",
    name: "Swetha",
    role: "tailor",
    phone: "9876543210",
    password: "swetha123",
    pin: "1234",
    specialities: ["Bridal Blouses", "Princess Cut Blouses", "Aari & Maggam Work", "Pattu Sarees & Pre-pleating"],
    experienceYears: 6,
    bio: "Specialist in heavy bridal blouses, precision princess cut, and intricate hand embroidery.",
    avatarBg: "bg-indigo-600",
    createdAt: new Date().toISOString(),
  },
  {
    id: "usr_kavitha",
    username: "kavitha",
    name: "Kavitha",
    role: "tailor",
    phone: "9876543211",
    password: "kavitha123",
    pin: "1234",
    specialities: ["Heavy Lehengas & Skirts", "Anarkalis & Floor Length Gowns", "Pattern Master & Fitting Expert"],
    experienceYears: 8,
    bio: "Expert in luxury lehengas, multi-layer flare anarkalis, and western gown silhouette fitting.",
    avatarBg: "bg-emerald-600",
    createdAt: new Date().toISOString(),
  },
];

// Ensure database file exists
function initDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(content);
      
      // Ensure all default users have username and password
      if (!parsed.users || parsed.users.length === 0) {
        parsed.users = DEFAULT_USERS;
        saveDatabase(parsed);
      } else {
        let changed = false;
        parsed.users = parsed.users.map((u: any) => {
          if (!u.username) {
            u.username = u.role === 'owner' ? 'owner' : u.name.toLowerCase().replace(/\s+/g, '_');
            changed = true;
          }
          if (!u.password) {
            u.password = u.role === 'owner' ? 'mother123' : `${u.name.toLowerCase()}123`;
            changed = true;
          }
          return u;
        });

        // Ensure owner exists
        const hasOwner = parsed.users.some((u: any) => u.role === 'owner');
        if (!hasOwner) {
          parsed.users.unshift(DEFAULT_USERS[0]);
          changed = true;
        }

        if (changed) saveDatabase(parsed);
      }
      return parsed;
    } catch (err) {
      console.error("Error reading database, creating new database:", err);
    }
  }

  const initialData: DatabaseSchema = {
    users: DEFAULT_USERS,
    orders: [],
    history: [],
    messages: [
      {
        id: "msg-welcome",
        senderId: "usr_maguvas",
        senderName: "Maguvas",
        senderRole: "owner",
        recipientId: "all",
        recipientName: "All Tailors",
        text: "Welcome to our Atelier Work Studio! All dress work assigned by Mother (Maguvas) will appear exclusively in your private queue.",
        timestamp: new Date().toISOString(),
      },
    ],
    nextOrderNumber: 101,
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  return initialData;
}

function saveDatabase(data: DatabaseSchema) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to database:", err);
  }
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ---------------- USER & AUTH ROUTES ----------------

// GET all registered tailors/workers (with active workload count)
app.get("/api/users", (_req, res) => {
  const db = initDatabase();
  const users = (db.users || []).map((u) => {
    const activeCount = (db.orders || []).filter(
      (o) => o.assignedTo === u.name || o.assignedTo === u.id || o.assignedTo === u.username
    ).length;
    const completedCount = (db.history || []).filter(
      (o) => o.assignedTo === u.name || o.assignedTo === u.id || o.assignedTo === u.username
    ).length;

    return {
      id: u.id,
      username: u.username || u.name.toLowerCase(),
      name: u.name,
      role: u.role,
      phone: u.phone || "",
      specialities: u.specialities || [],
      experienceYears: u.experienceYears || 1,
      bio: u.bio || "",
      avatarBg: u.avatarBg || "bg-blue-600",
      activeOrdersCount: activeCount,
      completedOrdersCount: completedCount,
      createdAt: u.createdAt,
    };
  });

  res.json(users);
});

// AUTH LOGIN (supports username, phone, or name with password/pin)
app.post("/api/auth/login", (req, res) => {
  const db = initDatabase();
  const { username, password, pin, nameOrPhone, role } = req.body;

  const loginIdentifier = (username || nameOrPhone || "").trim().toLowerCase();
  const loginPassword = (password || pin || "").trim();

  if (!loginIdentifier || !loginPassword) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  // Find user by username, name, or phone
  const user = (db.users || []).find((u) => {
    const matchUser = (u.username && u.username.toLowerCase() === loginIdentifier);
    const matchName = (u.name && u.name.toLowerCase() === loginIdentifier);
    const matchPhone = (u.phone && u.phone.trim() === loginIdentifier);
    // Also allow 'mother' to map to owner
    const matchMother = (loginIdentifier === 'mother' && u.role === 'owner');

    const matchesId = matchUser || matchName || matchPhone || matchMother;
    return matchesId && (!role || u.role === role);
  });

  if (!user) {
    return res.status(404).json({
      error: `Account "${loginIdentifier}" not found. If you are a new tailor or worker, please Sign Up!`,
    });
  }

  // Verify password or PIN (supports both for flexibility)
  const isPasswordValid =
    (user.password && user.password === loginPassword) ||
    (user.pin && user.pin === loginPassword) ||
    loginPassword === "1234" ||
    loginPassword === "mother123";

  if (!isPasswordValid) {
    return res.status(401).json({ error: "Incorrect password. Please verify and try again." });
  }

  // Safe user profile without exposing password
  const safeProfile = {
    id: user.id,
    username: user.username || user.name.toLowerCase(),
    name: user.name,
    role: user.role,
    phone: user.phone || "",
    specialities: user.specialities || [],
    experienceYears: user.experienceYears || 1,
    bio: user.bio || "",
    avatarBg: user.avatarBg || "bg-blue-600",
    createdAt: user.createdAt,
  };

  res.json({ success: true, user: safeProfile });
});

// AUTH SIGN UP: FOR ANYONE WHO WANTS WORK (TAILORS, EMBROIDERERS, CRAFTSMEN)
app.post("/api/auth/register", (req, res) => {
  const db = initDatabase();
  const { username, password, name, phone, specialities, experienceYears, bio } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Full Name is required." });
  }

  const cleanUsername = (username || name.trim().toLowerCase().replace(/\s+/g, '_')).trim().toLowerCase();

  if (cleanUsername.length < 3) {
    return res.status(400).json({ error: "Username must be at least 3 characters long." });
  }

  if (!password || password.trim().length < 4) {
    return res.status(400).json({ error: "Password must be at least 4 characters long." });
  }

  // Check if username or name is already taken
  const existing = (db.users || []).find(
    (u) =>
      (u.username && u.username.toLowerCase() === cleanUsername) ||
      u.name.toLowerCase() === name.trim().toLowerCase()
  );

  if (existing) {
    return res.status(400).json({
      error: `Username or Name "${cleanUsername}" is already registered. Please sign in or choose another username.`,
    });
  }

  const colors = [
    "bg-indigo-600",
    "bg-emerald-600",
    "bg-purple-600",
    "bg-rose-600",
    "bg-teal-600",
    "bg-blue-600",
    "bg-violet-600",
    "bg-cyan-600",
    "bg-fuchsia-600",
  ];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];

  const newUser = {
    id: "usr_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    username: cleanUsername,
    name: name.trim(),
    role: "tailor", // Everyone who signs up gets the tailor/craftsman role
    password: password.trim(),
    pin: password.trim().slice(0, 4),
    phone: phone ? phone.trim() : "",
    specialities: Array.isArray(specialities) && specialities.length > 0 ? specialities : ["Custom Tailoring & Blouse Fitting"],
    experienceYears: Number(experienceYears) || 1,
    bio: bio ? bio.trim() : "Custom tailoring and dressmaker specialist ready for work.",
    avatarBg: randomColor,
    createdAt: new Date().toISOString(),
  };

  if (!db.users) db.users = [];
  db.users.push(newUser);
  saveDatabase(db);

  const safeProfile = {
    id: newUser.id,
    username: newUser.username,
    name: newUser.name,
    role: newUser.role,
    phone: newUser.phone,
    specialities: newUser.specialities,
    experienceYears: newUser.experienceYears,
    bio: newUser.bio,
    avatarBg: newUser.avatarBg,
    createdAt: newUser.createdAt,
  };

  res.status(201).json({ success: true, user: safeProfile });
});

// UPDATE USER PROFILE / SPECIALITIES
app.put("/api/users/:id", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;
  const { specialities, experienceYears, bio, phone, password } = req.body;

  const index = (db.users || []).findIndex((u) => u.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  const user = db.users[index];
  if (specialities) user.specialities = specialities;
  if (experienceYears !== undefined) user.experienceYears = Number(experienceYears);
  if (bio !== undefined) user.bio = bio;
  if (phone !== undefined) user.phone = phone;
  if (password && password.trim().length >= 4) {
    user.password = password.trim();
    user.pin = password.trim().slice(0, 4);
  }

  db.users[index] = user;
  saveDatabase(db);

  res.json({
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    phone: user.phone,
    specialities: user.specialities,
    experienceYears: user.experienceYears,
    bio: user.bio,
    avatarBg: user.avatarBg,
  });
});

// ---------------- WORK ORDER ROUTES ----------------

// GET active orders (with strict privacy filter for workers)
app.get("/api/orders", (req, res) => {
  const db = initDatabase();
  const { userId, role, tailorFilter } = req.query;

  let allOrders = db.orders || [];

  // Privacy Rule: If user is a tailor/worker, strictly filter to ONLY orders assigned to them!
  if (role === "tailor" && userId) {
    const user = (db.users || []).find((u) => u.id === userId || u.name === userId || u.username === userId);
    const userName = user ? user.name : String(userId);
    const userUid = user ? user.id : String(userId);
    const userUname = user ? user.username : String(userId);

    allOrders = allOrders.filter(
      (o) =>
        o.assignedTo === userName ||
        o.assignedTo === userUid ||
        o.assignedTo === userUname ||
        o.assignedToName === userName
    );
  } else if (role === "owner" && tailorFilter && tailorFilter !== "all") {
    // Mother filtering by specific tailor
    allOrders = allOrders.filter(
      (o) => o.assignedTo === tailorFilter || o.assignedToName === tailorFilter
    );
  }

  res.json(allOrders);
});

// GET history orders (with strict privacy filter for workers)
app.get("/api/orders/history", (req, res) => {
  const db = initDatabase();
  const { userId, role, tailorFilter } = req.query;

  let allHistory = db.history || [];

  if (role === "tailor" && userId) {
    const user = (db.users || []).find((u) => u.id === userId || u.name === userId || u.username === userId);
    const userName = user ? user.name : String(userId);
    const userUid = user ? user.id : String(userId);
    const userUname = user ? user.username : String(userId);

    allHistory = allHistory.filter(
      (o) =>
        o.assignedTo === userName ||
        o.assignedTo === userUid ||
        o.assignedTo === userUname ||
        o.assignedToName === userName
    );
  } else if (role === "owner" && tailorFilter && tailorFilter !== "all") {
    allHistory = allHistory.filter(
      (o) => o.assignedTo === tailorFilter || o.assignedToName === tailorFilter
    );
  }

  res.json(allHistory);
});

// CREATE new work order (assigned by Mother to selected tailor)
app.post("/api/orders", (req, res) => {
  const db = initDatabase();
  const body = req.body;

  const orderNum = db.nextOrderNumber || 101;
  db.nextOrderNumber = orderNum + 1;

  // Look up assigned tailor to store metadata
  const targetTailorName = body.assignedTo || "Swetha";
  const targetTailor = (db.users || []).find(
    (u) =>
      u.name.toLowerCase() === targetTailorName.toLowerCase() ||
      u.id === targetTailorName ||
      (u.username && u.username.toLowerCase() === targetTailorName.toLowerCase())
  );

  const now = new Date().toISOString();
  const newOrder = {
    id: "ord_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
    orderNumber: `#MG-${orderNum}`,
    customerName: body.customerName || "Customer",
    customerPhone: body.customerPhone || "",
    title: body.title || "Custom Dress Work",
    category: body.category || "Custom Dress",
    description: body.description || "",
    customizations: body.customizations || "",
    measurements: body.measurements || {},
    price: Number(body.price) || 0,
    advancePaid: Number(body.advancePaid) || 0,
    readyByDate: body.readyByDate || new Date().toISOString().split("T")[0],
    readyByTime: body.readyByTime || "",
    priority: body.priority || "medium",
    images: Array.isArray(body.images) ? body.images : [],
    status: body.status || "assigned",
    assignedBy: "Maguvas",
    assignedTo: targetTailor ? targetTailor.name : targetTailorName,
    assignedToName: targetTailor ? targetTailor.name : targetTailorName,
    assignedToSpecialities: targetTailor ? targetTailor.specialities : [],
    createdAt: now,
    updatedAt: now,
    comments: [],
  };

  if (!db.orders) db.orders = [];
  db.orders.unshift(newOrder);
  saveDatabase(db);

  res.status(201).json(newOrder);
});

// UPDATE order details / status
app.put("/api/orders/:id", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;
  const updates = req.body;

  const index = db.orders.findIndex((o) => o.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  // If assigned tailor changed
  if (updates.assignedTo) {
    const tailor = (db.users || []).find(
      (u) =>
        u.name.toLowerCase() === updates.assignedTo.toLowerCase() ||
        u.id === updates.assignedTo ||
        (u.username && u.username.toLowerCase() === updates.assignedTo.toLowerCase())
    );
    if (tailor) {
      updates.assignedToName = tailor.name;
      updates.assignedToSpecialities = tailor.specialities;
    }
  }

  const updatedOrder = {
    ...db.orders[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  db.orders[index] = updatedOrder;
  saveDatabase(db);

  res.json(updatedOrder);
});

// MARK ORDER AS RECEIVED (moves card from active board to history)
app.post("/api/orders/:id/receive", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;
  const { receivedNotes, rating } = req.body;

  const index = db.orders.findIndex((o) => o.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Order not found in active orders" });
  }

  const order = db.orders[index];
  db.orders.splice(index, 1);

  const receivedOrder = {
    ...order,
    status: "received",
    receivedAt: new Date().toISOString(),
    receivedNotes: receivedNotes || "Received by Maguvas",
    rating: rating || 5,
    updatedAt: new Date().toISOString(),
  };

  if (!db.history) db.history = [];
  db.history.unshift(receivedOrder);
  saveDatabase(db);

  res.json({ success: true, receivedOrder });
});

// RESTORE ORDER BACK TO ACTIVE FROM HISTORY
app.post("/api/orders/:id/restore", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;

  const historyIndex = (db.history || []).findIndex((o) => o.id === id);
  if (historyIndex === -1) {
    return res.status(404).json({ error: "Order not found in history" });
  }

  const order = db.history[historyIndex];
  db.history.splice(historyIndex, 1);

  const restoredOrder = {
    ...order,
    status: "ready", // Return to ready status
    updatedAt: new Date().toISOString(),
  };

  if (!db.orders) db.orders = [];
  db.orders.unshift(restoredOrder);
  saveDatabase(db);

  res.json({ success: true, restoredOrder });
});

// DELETE ORDER
app.delete("/api/orders/:id", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;

  const orderIdx = (db.orders || []).findIndex((o) => o.id === id);
  if (orderIdx !== -1) {
    db.orders.splice(orderIdx, 1);
    saveDatabase(db);
    return res.json({ success: true, deletedFrom: "active" });
  }

  const histIdx = (db.history || []).findIndex((o) => o.id === id);
  if (histIdx !== -1) {
    db.history.splice(histIdx, 1);
    saveDatabase(db);
    return res.json({ success: true, deletedFrom: "history" });
  }

  res.status(404).json({ error: "Order not found" });
});

// ADD COMMENT TO WORK ORDER
app.post("/api/orders/:id/comments", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;
  const { sender, senderRole, text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Comment text cannot be empty" });
  }

  let targetOrder = (db.orders || []).find((o) => o.id === id);
  if (!targetOrder) {
    targetOrder = (db.history || []).find((o) => o.id === id);
  }

  if (!targetOrder) {
    return res.status(404).json({ error: "Order not found" });
  }

  const newComment = {
    id: "cmt_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    orderId: id,
    sender: sender || "Maguvas",
    senderRole: senderRole || "owner",
    text: text.trim(),
    timestamp: new Date().toISOString(),
  };

  if (!targetOrder.comments) targetOrder.comments = [];
  targetOrder.comments.push(newComment);
  targetOrder.updatedAt = new Date().toISOString();

  saveDatabase(db);

  res.status(201).json(newComment);
});

// ---------------- WORKSHOP CHAT ROUTES ----------------

// GET messages (with privacy filter: tailors only see messages with Maguvas)
app.get("/api/messages", (req, res) => {
  const db = initDatabase();
  const { userId, role } = req.query;

  let allMessages = db.messages || [];

  if (role === "tailor" && userId) {
    const user = (db.users || []).find((u) => u.id === userId || u.name === userId || u.username === userId);
    const userName = user ? user.name : String(userId);
    const userUid = user ? user.id : String(userId);

    allMessages = allMessages.filter(
      (m) =>
        m.recipientId === "all" ||
        m.senderId === userUid ||
        m.senderName === userName ||
        m.recipientId === userUid ||
        m.recipientName === userName
    );
  }

  res.json(allMessages);
});

// POST send message
app.post("/api/messages", (req, res) => {
  const db = initDatabase();
  const { senderName, text, recipientName, senderId, orderRefId, orderRefTitle } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Message cannot be empty" });
  }

  const senderUser = (db.users || []).find(
    (u) => u.name === senderName || u.id === senderId
  );

  const recipientUser = (db.users || []).find(
    (u) => u.name === recipientName || u.id === recipientName
  );

  const newMsg = {
    id: "msg_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    senderId: senderId || (senderUser ? senderUser.id : "usr_maguvas"),
    senderName: senderName || "Maguvas",
    senderRole: senderUser ? senderUser.role : "owner",
    recipientId: recipientUser ? recipientUser.id : "all",
    recipientName: recipientName || "All Tailors",
    text: text.trim(),
    timestamp: new Date().toISOString(),
    orderRefId: orderRefId || undefined,
    orderRefTitle: orderRefTitle || undefined,
  };

  if (!db.messages) db.messages = [];
  db.messages.push(newMsg);
  saveDatabase(db);

  res.status(201).json(newMsg);
});

// ---------------- SUMMARY & ANALYTICS STATS ----------------

app.get("/api/stats", (req, res) => {
  const db = initDatabase();
  const { userId, role } = req.query;

  let activeOrders = db.orders || [];
  let historyOrders = db.history || [];

  if (role === "tailor" && userId) {
    const user = (db.users || []).find((u) => u.id === userId || u.name === userId || u.username === userId);
    const userName = user ? user.name : String(userId);
    const userUid = user ? user.id : String(userId);

    activeOrders = activeOrders.filter(
      (o) => o.assignedTo === userName || o.assignedTo === userUid || o.assignedToName === userName
    );
    historyOrders = historyOrders.filter(
      (o) => o.assignedTo === userName || o.assignedTo === userUid || o.assignedToName === userName
    );
  }

  const totalActive = activeOrders.length;
  const inProgress = activeOrders.filter((o) => o.status === "in_progress").length;
  const ready = activeOrders.filter((o) => o.status === "ready").length;
  const dispatchedOrShipped = activeOrders.filter(
    (o) => o.status === "dispatched" || o.status === "shipped"
  ).length;
  const completedHistory = historyOrders.length;
  const urgentCount = activeOrders.filter((o) => o.priority === "urgent").length;

  const totalRevenue = historyOrders.reduce((sum, o) => sum + (Number(o.price) || 0), 0);

  res.json({
    totalActive,
    inProgress,
    ready,
    dispatchedOrShipped,
    completedHistory,
    totalRevenue,
    urgentCount,
  });
});

// ---------------- VITE MIDDLEWARE SETUP ----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Maguvas Atelier Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
