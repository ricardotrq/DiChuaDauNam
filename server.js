const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

// Seat coordinates (% inside the sanctuary floor) for the 7 prayer mats
const SEAT_POSITIONS = [
  { x: 14, y: 68 },
  { x: 26, y: 68 },
  { x: 38, y: 68 },
  { x: 50, y: 68 },
  { x: 62, y: 68 },
  { x: 74, y: 68 },
  { x: 86, y: 68 },
];

// Active rooms: pagodaId -> Map<clientId, UserState>
const rooms = new Map();
// Active WebSocket sockets: socket -> { id, pagodaId }
const clients = new Map();

function getRoom(pagodaId) {
  if (!rooms.has(pagodaId)) {
    rooms.set(pagodaId, new Map());
  }
  return rooms.get(pagodaId);
}

// --- Minimal RFC 6455 WebSocket implementation (zero external dependencies) ---

function encodeWSFrame(payloadStr, opcode = 0x1) {
  const payload = Buffer.from(payloadStr, "utf8");
  const len = payload.length;
  let header;

  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function sendJSON(socket, data) {
  if (!socket || socket.destroyed || !socket.writable) return;
  try {
    socket.write(encodeWSFrame(JSON.stringify(data)));
  } catch (_) {
    // ignore write error on closing socket
  }
}

function broadcastToRoom(pagodaId, data, excludeSocket = null) {
  const frame = encodeWSFrame(JSON.stringify(data));
  for (const [sock, meta] of clients.entries()) {
    if (meta.pagodaId === pagodaId && sock !== excludeSocket && !sock.destroyed && sock.writable) {
      try {
        sock.write(frame);
      } catch (_) {}
    }
  }
}

function getPagodaCounts() {
  const counts = {};
  for (const [pagodaId, roomMap] of rooms.entries()) {
    if (roomMap.size > 0) {
      counts[pagodaId] = roomMap.size;
    }
  }
  return counts;
}

function broadcastCounts() {
  const payload = { type: "pagoda_counts", counts: getPagodaCounts() };
  const frame = encodeWSFrame(JSON.stringify(payload));
  for (const [sock] of clients.entries()) {
    if (!sock.destroyed && sock.writable) {
      try {
        sock.write(frame);
      } catch (_) {}
    }
  }
}

function leaveCurrentRoom(socket) {
  const meta = clients.get(socket);
  if (!meta || !meta.pagodaId) return;
  const oldPagodaId = meta.pagodaId;
  const room = rooms.get(oldPagodaId);
  if (room && room.has(meta.id)) {
    room.delete(meta.id);
    if (room.size === 0) {
      rooms.delete(oldPagodaId);
    } else {
      broadcastToRoom(oldPagodaId, {
        type: "user_left",
        userId: meta.id,
        users: Array.from(room.values()),
      });
    }
  }
  meta.pagodaId = null;
  broadcastCounts();
}

function handleMessage(socket, rawText) {
  let msg;
  try {
    msg = JSON.parse(rawText);
  } catch {
    return;
  }

  const meta = clients.get(socket);
  if (!meta) return;

  switch (msg.type) {
    case "hello": {
      if (msg.userId && typeof msg.userId === "string") {
        meta.id = msg.userId.slice(0, 64);
      }
      sendJSON(socket, {
        type: "pagoda_counts",
        counts: getPagodaCounts(),
      });
      break;
    }

    case "join_pagoda": {
      const { pagodaId, user } = msg;
      if (!pagodaId || !user || !user.username) return;

      // Leave previous room if any
      if (meta.pagodaId && meta.pagodaId !== pagodaId) {
        leaveCurrentRoom(socket);
      }

      if (user.id) meta.id = String(user.id).slice(0, 64);
      meta.pagodaId = String(pagodaId).slice(0, 64);

      const room = getRoom(meta.pagodaId);
      // Place user in the lower standing/courtyard area with slight random spread
      const startX = typeof user.x === "number" ? Math.max(8, Math.min(92, user.x)) : 20 + Math.random() * 60;
      const startY = typeof user.y === "number" ? Math.max(74, Math.min(94, user.y)) : 80 + Math.random() * 12;

      const userState = {
        id: meta.id,
        username: String(user.username).slice(0, 32),
        gender: user.gender === "male" ? "male" : "female",
        avatar: typeof user.avatar === "string" ? user.avatar.slice(0, 120000) : "",
        x: Math.round(startX * 10) / 10,
        y: Math.round(startY * 10) / 10,
        seatIndex: null,
        action: "idle",
        wish: "",
        updatedAt: Date.now(),
      };

      room.set(meta.id, userState);

      // Send full room state to everyone in the pagoda
      broadcastToRoom(meta.pagodaId, {
        type: "room_state",
        pagodaId: meta.pagodaId,
        users: Array.from(room.values()),
      });
      broadcastCounts();
      break;
    }

    case "leave_pagoda": {
      leaveCurrentRoom(socket);
      break;
    }

    case "move": {
      if (!meta.pagodaId) return;
      const room = rooms.get(meta.pagodaId);
      if (!room) return;
      const u = room.get(meta.id);
      if (!u) return;

      const x = Math.max(6, Math.min(94, Number(msg.x) || 50));
      const y = Math.max(74, Math.min(94, Number(msg.y) || 82));

      u.x = Math.round(x * 10) / 10;
      u.y = Math.round(y * 10) / 10;
      // Moving into the lower walking area vacates any occupied seat
      u.seatIndex = null;
      u.action = "walking";
      u.updatedAt = Date.now();

      broadcastToRoom(meta.pagodaId, {
        type: "user_updated",
        user: u,
      });
      break;
    }

    case "claim_seat": {
      if (!meta.pagodaId) return;
      const room = rooms.get(meta.pagodaId);
      if (!room) return;
      const u = room.get(meta.id);
      if (!u) return;

      const seatIndex = Number(msg.seatIndex);
      if (!Number.isInteger(seatIndex) || seatIndex < 0 || seatIndex >= 7) return;

      // Check if seat is already occupied by someone else
      let occupiedBy = null;
      for (const other of room.values()) {
        if (other.id !== meta.id && other.seatIndex === seatIndex) {
          occupiedBy = other;
          break;
        }
      }

      if (occupiedBy) {
        sendJSON(socket, {
          type: "seat_taken",
          seatIndex,
          occupiedBy: occupiedBy.username,
        });
        return;
      }

      u.seatIndex = seatIndex;
      u.x = SEAT_POSITIONS[seatIndex].x;
      u.y = SEAT_POSITIONS[seatIndex].y;
      u.action = "seated";
      u.updatedAt = Date.now();

      broadcastToRoom(meta.pagodaId, {
        type: "room_state",
        pagodaId: meta.pagodaId,
        users: Array.from(room.values()),
      });
      break;
    }

    case "leave_seat": {
      if (!meta.pagodaId) return;
      const room = rooms.get(meta.pagodaId);
      if (!room) return;
      const u = room.get(meta.id);
      if (!u) return;

      u.seatIndex = null;
      u.x = Math.round((20 + Math.random() * 60) * 10) / 10;
      u.y = Math.round((80 + Math.random() * 12) * 10) / 10;
      u.action = "idle";
      u.updatedAt = Date.now();

      broadcastToRoom(meta.pagodaId, {
        type: "room_state",
        pagodaId: meta.pagodaId,
        users: Array.from(room.values()),
      });
      break;
    }

    case "pray": {
      if (!meta.pagodaId) return;
      const room = rooms.get(meta.pagodaId);
      if (!room) return;
      const u = room.get(meta.id);
      if (!u) return;

      u.action = msg.action === "incense" ? "incense" : "bowing";
      u.wish = typeof msg.wish === "string" ? msg.wish.slice(0, 100) : "";
      u.updatedAt = Date.now();

      broadcastToRoom(meta.pagodaId, {
        type: "user_prayed",
        user: u,
      });
      break;
    }

    case "update_profile": {
      if (!meta.pagodaId) return;
      const room = rooms.get(meta.pagodaId);
      if (!room) return;
      const u = room.get(meta.id);
      if (!u) return;
      if (msg.username) u.username = String(msg.username).slice(0, 32);
      if (msg.gender === "male" || msg.gender === "female") u.gender = msg.gender;
      if (typeof msg.avatar === "string") u.avatar = msg.avatar.slice(0, 120000);
      u.updatedAt = Date.now();
      broadcastToRoom(meta.pagodaId, {
        type: "room_state",
        pagodaId: meta.pagodaId,
        users: Array.from(room.values()),
      });
      break;
    }
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  let filePath = path.join(PUBLIC_DIR, urlPath === "/" ? "index.html" : urlPath);

  // Prevent path traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for SPA routes
      filePath = path.join(PUBLIC_DIR, "index.html");
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content);
    });
  });
});

// WebSocket Upgrade Handler
server.on("upgrade", (req, socket) => {
  if (req.headers["upgrade"]?.toLowerCase() !== "websocket") {
    socket.destroy();
    return;
  }

  const key = req.headers["sec-websocket-key"];
  if (!key) {
    socket.destroy();
    return;
  }

  const acceptKey = crypto
    .createHash("sha1")
    .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
    .digest("base64");

  const headers = [
    "HTTP/1.1 101 Switching Protocols",
    "Upgrade: websocket",
    "Connection: Upgrade",
    `Sec-WebSocket-Accept: ${acceptKey}`,
    "\r\n",
  ];
  socket.write(headers.join("\r\n"));

  const clientId = "u-" + crypto.randomBytes(6).toString("hex");
  clients.set(socket, { id: clientId, pagodaId: null });

  let buffer = Buffer.alloc(0);

  socket.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    while (buffer.length >= 2) {
      const firstByte = buffer[0];
      const secondByte = buffer[1];
      const opcode = firstByte & 0x0f;
      const isMasked = (secondByte & 0x80) !== 0;
      let payloadLen = secondByte & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        payloadLen = Number(buffer.readBigUInt64BE(2));
        offset = 10;
      }

      const maskLen = isMasked ? 4 : 0;
      const totalLen = offset + maskLen + payloadLen;
      if (buffer.length < totalLen) return;

      let payload = buffer.subarray(offset + maskLen, totalLen);
      if (isMasked) {
        const mask = buffer.subarray(offset, offset + 4);
        const unmasked = Buffer.alloc(payloadLen);
        for (let i = 0; i < payloadLen; i++) {
          unmasked[i] = payload[i] ^ mask[i % 4];
        }
        payload = unmasked;
      }

      buffer = buffer.subarray(totalLen);

      if (opcode === 0x8) {
        // Close frame
        socket.end();
        return;
      } else if (opcode === 0x9) {
        // Ping -> Pong
        socket.write(encodeWSFrame(payload.toString("utf8"), 0xA));
      } else if (opcode === 0x1) {
        // Text frame
        handleMessage(socket, payload.toString("utf8"));
      }
    }
  });

  const cleanup = () => {
    leaveCurrentRoom(socket);
    clients.delete(socket);
  };

  socket.on("close", cleanup);
  socket.on("error", cleanup);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🙏 Đi Chùa Lễ Phật Đầu Năm server đang chạy tại http://localhost:${PORT}`);
});
