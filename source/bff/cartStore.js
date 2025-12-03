const crypto = require("crypto");
const pool = require("./db");

const normalizeNumber = (value, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const computeTotal = (items) =>
  Number(
    items
      .reduce((sum, item) => sum + normalizeNumber(item.quantity) * normalizeNumber(item.price), 0)
      .toFixed(2)
  );

class CartStore {
  constructor() {
    this.ensureSessionId = () =>
      crypto.randomUUID ? crypto.randomUUID().replace(/-/g, "") : Math.random().toString(36).slice(2) + Date.now();
  }

  async getCart({ userId, sessionId }) {
    const keyType = userId ? "user" : "guest";
    const key = userId || sessionId || this.ensureSessionId();

    const where = keyType === "user" ? "user_id = ?" : "session_id = ?";
    const params = [key];

    const [rows] = await pool.query(
      `SELECT product_id, quantity, price, title, thumbnail FROM cart_items WHERE ${where}`,
      params
    );

    const items = rows.map((row) => ({
      productId: row.product_id,
      quantity: normalizeNumber(row.quantity, 0),
      price: normalizeNumber(row.price, 0),
      title: row.title,
      thumbnail: row.thumbnail
    }));

    return {
      keyType,
      key,
      items,
      total: computeTotal(items)
    };
  }

  async addItem({ userId, sessionId, item }) {
    if (!item?.productId) {
      throw new Error("productId required");
    }

    const keyType = userId ? "user" : "guest";
    const key = userId || sessionId || this.ensureSessionId();

    await pool.query(
      `INSERT INTO cart_items (session_id, user_id, product_id, quantity, price, title, thumbnail)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         quantity = quantity + VALUES(quantity),
         price = VALUES(price),
         title = VALUES(title),
         thumbnail = VALUES(thumbnail)`,
      [
        keyType === "guest" ? key : null,
        keyType === "user" ? key : null,
        item.productId,
        normalizeNumber(item.quantity, 1),
        normalizeNumber(item.price, 0),
        item.title || null,
        item.thumbnail || null
      ]
    );

    return this.getCart({ userId: keyType === "user" ? key : null, sessionId: keyType === "guest" ? key : null });
  }

  async merge({ sessionId, userId }) {
    if (!sessionId || !userId) {
      throw new Error("sessionId & userId required");
    }

    await pool.query("UPDATE cart_items SET user_id = ?, session_id = NULL WHERE session_id = ?", [userId, sessionId]);
    return this.getCart({ userId });
  }

  async clear({ userId, sessionId }) {
    const keyType = userId ? "user" : sessionId ? "guest" : null;
    const key = userId || sessionId;
    if (!keyType) return { cleared: null };

    const where = keyType === "user" ? "user_id = ?" : "session_id = ?";
    const [result] = await pool.query(`DELETE FROM cart_items WHERE ${where}`, [key]);

    return { cleared: keyType, key, removed: result.affectedRows };
  }
}

module.exports = new CartStore();
