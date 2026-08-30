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
  orders: any[];
  history: any[];
  messages: any[];
  nextOrderNumber: number;
}

// Ensure database file exists
function initDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    } catch (err) {
      console.error("Error reading database, creating new empty database:", err);
    }
  }

  // Initial database state with ZERO cards as requested by user
  const initialData: DatabaseSchema = {
    orders: [],
    history: [],
    messages: [
      {
        id: "msg-welcome",
        sender: "Maguvas",
        text: "Welcome to our Work Studio! All work assigned here will appear instantly.",
        timestamp: new Date().toISOString(),
      }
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

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// GET active orders (not received)
app.get("/api/orders", (_req, res) => {
  const db = initDatabase();
  res.json(db.orders || []);
});

// GET completed / received order history
app.get("/api/orders/history", (_req, res) => {
  const db = initDatabase();
  res.json(db.history || []);
});

// CREATE new work order (assigned by Maguvas)
app.post("/api/orders", (req, res) => {
  const db = initDatabase();
  const body = req.body;

  const orderNum = db.nextOrderNumber || 101;
  db.nextOrderNumber = orderNum + 1;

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
    assignedTo: "Swetha",
    createdAt: now,
    updatedAt: now,
    comments: [],
  };

  db.orders.unshift(newOrder);
  saveDatabase(db);

  res.status(201).json(newOrder);
});

// UPDATE order details / status (e.g. Swetha drag & drop or Maguvas priority change)
app.put("/api/orders/:id", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;
  const updates = req.body;

  const index = db.orders.findIndex((o) => o.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Order not found" });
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
  // Remove from active orders
  db.orders.splice(index, 1);

  // Mark status as received with metadata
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

// RESTORE order from history back to active
app.post("/api/orders/:id/restore", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;

  const index = (db.history || []).findIndex((o) => o.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Order not found in history" });
  }

  const order = db.history[index];
  db.history.splice(index, 1);

  const restoredOrder = {
    ...order,
    status: "ready",
    receivedAt: undefined,
    updatedAt: new Date().toISOString(),
  };

  db.orders.unshift(restoredOrder);
  saveDatabase(db);

  res.json({ success: true, restoredOrder });
});

// DELETE active or history order
app.delete("/api/orders/:id", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;

  db.orders = db.orders.filter((o) => o.id !== id);
  if (db.history) {
    db.history = db.history.filter((o) => o.id !== id);
  }
  saveDatabase(db);

  res.json({ success: true, id });
});

// ADD COMMENT/QUESTION to a specific order card
app.post("/api/orders/:id/comments", (req, res) => {
  const db = initDatabase();
  const { id } = req.params;
  const { sender, text } = req.body;

  if (!text || !sender) {
    return res.status(400).json({ error: "Sender and text required" });
  }

  const order = db.orders.find((o) => o.id === id);
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  const newComment = {
    id: "cmt_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    orderId: id,
    sender,
    text,
    timestamp: new Date().toISOString(),
  };

  if (!order.comments) order.comments = [];
  order.comments.push(newComment);
  order.updatedAt = new Date().toISOString();

  saveDatabase(db);
  res.status(201).json(newComment);
});

// GET CHAT MESSAGES
app.get("/api/messages", (_req, res) => {
  const db = initDatabase();
  res.json(db.messages || []);
});

// POST CHAT MESSAGE
app.post("/api/messages", (req, res) => {
  const db = initDatabase();
  const { sender, text, orderRefId, orderRefTitle } = req.body;

  if (!text || !sender) {
    return res.status(400).json({ error: "Sender and text are required" });
  }

  const newMsg = {
    id: "msg_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
    sender,
    text,
    timestamp: new Date().toISOString(),
    orderRefId,
    orderRefTitle,
  };

  if (!db.messages) db.messages = [];
  db.messages.push(newMsg);

  // Keep last 300 messages
  if (db.messages.length > 300) {
    db.messages = db.messages.slice(-300);
  }

  saveDatabase(db);
  res.status(201).json(newMsg);
});

// GET DASHBOARD STATS
app.get("/api/stats", (_req, res) => {
  const db = initDatabase();
  const orders = db.orders || [];
  const history = db.history || [];

  const totalActive = orders.length;
  const inProgress = orders.filter((o) => o.status === "in_progress").length;
  const ready = orders.filter((o) => o.status === "ready").length;
  const dispatchedOrShipped = orders.filter((o) => o.status === "dispatched" || o.status === "shipped").length;
  const completedHistory = history.length;
  const urgentCount = orders.filter((o) => o.priority === "urgent").length;

  const totalRevenue = history.reduce((sum, o) => sum + (Number(o.price) || 0), 0);
  const pipelineValue = orders.reduce((sum, o) => sum + (Number(o.price) || 0), 0);

  res.json({
    totalActive,
    inProgress,
    ready,
    dispatchedOrShipped,
    completedHistory,
    urgentCount,
    totalRevenue,
    pipelineValue,
  });
});

// RESET / SEED SAMPLE DATA (optional utility)
app.post("/api/reset", (req, res) => {
  const db: DatabaseSchema = {
    orders: [],
    history: [],
    messages: [
      {
        id: "msg-welcome",
        sender: "Maguvas",
        text: "Studio reset to clean slate. Ready for new orders!",
        timestamp: new Date().toISOString(),
      }
    ],
    nextOrderNumber: 101,
  };
  saveDatabase(db);
  res.json({ success: true, message: "Database reset to empty state." });
});

async function startServer() {
  // Vite middleware for development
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
    console.log(`Maguvas & Swetha Work Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
