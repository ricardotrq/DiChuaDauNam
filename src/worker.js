import { DurableObject } from "cloudflare:workers";

// Tọa độ 7 bồ đoàn (% trong khu vực sàn Chánh Điện)
const SEAT_POSITIONS = [
  { x: 14, y: 68 },
  { x: 26, y: 68 },
  { x: 38, y: 68 },
  { x: 50, y: 68 },
  { x: 62, y: 68 },
  { x: 74, y: 68 },
  { x: 86, y: 68 },
];

export class PagodaHub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS presence (
          id TEXT PRIMARY KEY,
          pagoda_id TEXT NOT NULL,
          username TEXT NOT NULL,
          gender TEXT NOT NULL DEFAULT 'female',
          avatar TEXT NOT NULL,
          x REAL NOT NULL,
          y REAL NOT NULL,
          seat_index INTEGER,
          action TEXT NOT NULL,
          wish TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        )
      `);
      try {
        this.ctx.storage.sql.exec("ALTER TABLE presence ADD COLUMN gender TEXT NOT NULL DEFAULT 'female'");
      } catch (_) {}
    });
  }

  async fetch(request) {
    const upgradeHeader = request.headers.get("Upgrade");
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
      return new Response("Expected WebSocket upgrade", { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    const clientId = "u-" + crypto.randomUUID().slice(0, 12);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id: clientId, pagodaId: null });

    return new Response(null, { status: 101, webSocket: client });
  }

  getRoomUsers(pagodaId) {
    const rows = this.ctx.storage.sql
      .exec(
        "SELECT id, pagoda_id, username, gender, avatar, x, y, seat_index, action, wish, updated_at FROM presence WHERE pagoda_id = ?",
        pagodaId
      )
      .toArray();
    return rows.map((r) => ({
      id: r.id,
      username: r.username,
      gender: r.gender === "male" ? "male" : "female",
      avatar: r.avatar,
      x: r.x,
      y: r.y,
      seatIndex: r.seat_index === null ? null : Number(r.seat_index),
      action: r.action,
      wish: r.wish,
      updatedAt: r.updated_at,
    }));
  }

  getPagodaCounts() {
    const rows = this.ctx.storage.sql
      .exec("SELECT pagoda_id, COUNT(*) as cnt FROM presence GROUP BY pagoda_id")
      .toArray();
    const counts = {};
    for (const r of rows) {
      if (r.cnt > 0) counts[r.pagoda_id] = Number(r.cnt);
    }
    return counts;
  }

  sendJSON(ws, data) {
    try {
      ws.send(JSON.stringify(data));
    } catch (_) {}
  }

  broadcastToRoom(pagodaId, data) {
    const payload = JSON.stringify(data);
    for (const sock of this.ctx.getWebSockets()) {
      const att = sock.deserializeAttachment();
      if (att && att.pagodaId === pagodaId) {
        try {
          sock.send(payload);
        } catch (_) {}
      }
    }
  }

  broadcastCounts() {
    const payload = JSON.stringify({
      type: "pagoda_counts",
      counts: this.getPagodaCounts(),
    });
    for (const sock of this.ctx.getWebSockets()) {
      try {
        sock.send(payload);
      } catch (_) {}
    }
  }

  pruneDisconnected() {
    const activeIds = new Set();
    for (const sock of this.ctx.getWebSockets()) {
      const att = sock.deserializeAttachment();
      if (att && att.id) activeIds.add(att.id);
    }
    const rows = this.ctx.storage.sql.exec("SELECT id FROM presence").toArray();
    for (const r of rows) {
      if (!activeIds.has(r.id)) {
        this.ctx.storage.sql.exec("DELETE FROM presence WHERE id = ?", r.id);
      }
    }
  }

  leaveCurrentRoom(ws) {
    const att = ws.deserializeAttachment() || {};
    if (!att.pagodaId) return;
    const oldPagodaId = att.pagodaId;
    this.ctx.storage.sql.exec("DELETE FROM presence WHERE id = ?", att.id);
    ws.serializeAttachment({ id: att.id, pagodaId: null });

    this.broadcastToRoom(oldPagodaId, {
      type: "user_left",
      userId: att.id,
      users: this.getRoomUsers(oldPagodaId),
    });
    this.broadcastCounts();
  }

  async webSocketMessage(ws, rawMessage) {
    let msg;
    try {
      msg = JSON.parse(typeof rawMessage === "string" ? rawMessage : new TextDecoder().decode(rawMessage));
    } catch {
      return;
    }

    const att = ws.deserializeAttachment() || { id: "u-" + crypto.randomUUID().slice(0, 12), pagodaId: null };

    switch (msg.type) {
      case "hello": {
        this.pruneDisconnected();
        if (msg.userId && typeof msg.userId === "string") {
          att.id = msg.userId.slice(0, 64);
          ws.serializeAttachment(att);
        }
        this.sendJSON(ws, {
          type: "pagoda_counts",
          counts: this.getPagodaCounts(),
        });
        break;
      }

      case "join_pagoda": {
        const { pagodaId, user } = msg;
        if (!pagodaId || !user || !user.username) return;

        if (att.pagodaId && att.pagodaId !== pagodaId) {
          this.leaveCurrentRoom(ws);
        }

        const userId = user.id ? String(user.id).slice(0, 64) : att.id;
        const cleanPagodaId = String(pagodaId).slice(0, 64);
        ws.serializeAttachment({ id: userId, pagodaId: cleanPagodaId });

        const startX =
          typeof user.x === "number" ? Math.max(8, Math.min(92, user.x)) : 20 + Math.random() * 60;
        const startY =
          typeof user.y === "number" ? Math.max(74, Math.min(94, user.y)) : 80 + Math.random() * 12;

        this.ctx.storage.sql.exec(
          `INSERT OR REPLACE INTO presence
            (id, pagoda_id, username, gender, avatar, x, y, seat_index, action, wish, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, NULL, 'idle', '', ?)`,
          userId,
          cleanPagodaId,
          String(user.username).slice(0, 32),
          user.gender === "male" ? "male" : "female",
          typeof user.avatar === "string" ? user.avatar.slice(0, 120000) : "",
          Math.round(startX * 10) / 10,
          Math.round(startY * 10) / 10,
          Date.now()
        );

        this.broadcastToRoom(cleanPagodaId, {
          type: "room_state",
          pagodaId: cleanPagodaId,
          users: this.getRoomUsers(cleanPagodaId),
        });
        this.broadcastCounts();
        break;
      }

      case "leave_pagoda": {
        this.leaveCurrentRoom(ws);
        break;
      }

      case "move": {
        if (!att.pagodaId) return;
        const x = Math.round(Math.max(6, Math.min(94, Number(msg.x) || 50)) * 10) / 10;
        const y = Math.round(Math.max(74, Math.min(94, Number(msg.y) || 82)) * 10) / 10;

        this.ctx.storage.sql.exec(
          "UPDATE presence SET x = ?, y = ?, seat_index = NULL, action = 'walking', updated_at = ? WHERE id = ?",
          x,
          y,
          Date.now(),
          att.id
        );

        const row = this.ctx.storage.sql
          .exec("SELECT * FROM presence WHERE id = ?", att.id)
          .toArray()[0];
        if (!row) return;

        this.broadcastToRoom(att.pagodaId, {
          type: "user_updated",
          user: {
            id: row.id,
            username: row.username,
            gender: row.gender === "male" ? "male" : "female",
            avatar: row.avatar,
            x: row.x,
            y: row.y,
            seatIndex: null,
            action: row.action,
            wish: row.wish,
            updatedAt: row.updated_at,
          },
        });
        break;
      }

      case "claim_seat": {
        if (!att.pagodaId) return;
        const seatIndex = Number(msg.seatIndex);
        if (!Number.isInteger(seatIndex) || seatIndex < 0 || seatIndex >= 7) return;

        const existing = this.ctx.storage.sql
          .exec(
            "SELECT id, username FROM presence WHERE pagoda_id = ? AND seat_index = ? AND id != ?",
            att.pagodaId,
            seatIndex,
            att.id
          )
          .toArray()[0];

        if (existing) {
          this.sendJSON(ws, {
            type: "seat_taken",
            seatIndex,
            occupiedBy: existing.username,
          });
          return;
        }

        const pos = SEAT_POSITIONS[seatIndex];
        this.ctx.storage.sql.exec(
          "UPDATE presence SET seat_index = ?, x = ?, y = ?, action = 'seated', updated_at = ? WHERE id = ?",
          seatIndex,
          pos.x,
          pos.y,
          Date.now(),
          att.id
        );

        this.broadcastToRoom(att.pagodaId, {
          type: "room_state",
          pagodaId: att.pagodaId,
          users: this.getRoomUsers(att.pagodaId),
        });
        break;
      }

      case "leave_seat": {
        if (!att.pagodaId) return;
        const x = Math.round((20 + Math.random() * 60) * 10) / 10;
        const y = Math.round((80 + Math.random() * 12) * 10) / 10;

        this.ctx.storage.sql.exec(
          "UPDATE presence SET seat_index = NULL, x = ?, y = ?, action = 'idle', updated_at = ? WHERE id = ?",
          x,
          y,
          Date.now(),
          att.id
        );

        this.broadcastToRoom(att.pagodaId, {
          type: "room_state",
          pagodaId: att.pagodaId,
          users: this.getRoomUsers(att.pagodaId),
        });
        break;
      }

      case "pray": {
        if (!att.pagodaId) return;
        const action = msg.action === "incense" ? "incense" : "bowing";
        const wish = typeof msg.wish === "string" ? msg.wish.slice(0, 100) : "";

        this.ctx.storage.sql.exec(
          "UPDATE presence SET action = ?, wish = ?, updated_at = ? WHERE id = ?",
          action,
          wish,
          Date.now(),
          att.id
        );

        const row = this.ctx.storage.sql
          .exec("SELECT * FROM presence WHERE id = ?", att.id)
          .toArray()[0];
        if (!row) return;

        this.broadcastToRoom(att.pagodaId, {
          type: "user_prayed",
          user: {
            id: row.id,
            username: row.username,
            gender: row.gender === "male" ? "male" : "female",
            avatar: row.avatar,
            x: row.x,
            y: row.y,
            seatIndex: row.seat_index === null ? null : Number(row.seat_index),
            action: row.action,
            wish: row.wish,
            updatedAt: row.updated_at,
          },
        });
        break;
      }

      case "update_profile": {
        if (!att.pagodaId) return;
        const row = this.ctx.storage.sql
          .exec("SELECT username, gender, avatar FROM presence WHERE id = ?", att.id)
          .toArray()[0];
        if (!row) return;

        const newName = msg.username ? String(msg.username).slice(0, 32) : row.username;
        const newGender = msg.gender === "male" || msg.gender === "female" ? msg.gender : row.gender;
        const newAvatar = typeof msg.avatar === "string" ? msg.avatar.slice(0, 120000) : row.avatar;

        this.ctx.storage.sql.exec(
          "UPDATE presence SET username = ?, gender = ?, avatar = ?, updated_at = ? WHERE id = ?",
          newName,
          newGender,
          newAvatar,
          Date.now(),
          att.id
        );

        this.broadcastToRoom(att.pagodaId, {
          type: "room_state",
          pagodaId: att.pagodaId,
          users: this.getRoomUsers(att.pagodaId),
        });
        break;
      }
    }
  }

  async webSocketClose(ws) {
    this.leaveCurrentRoom(ws);
  }

  async webSocketError(ws) {
    this.leaveCurrentRoom(ws);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Chuyển tiếp kết nối WebSocket /ws vào Durable Object PagodaHub
    if (url.pathname === "/ws") {
      const stub = env.PAGODA_HUB.getByName("main-hub");
      return stub.fetch(request);
    }

    // Phục vụ giao diện tĩnh (HTML/CSS/JS/ảnh) từ thư mục public/
    return env.ASSETS.fetch(request);
  },
};
