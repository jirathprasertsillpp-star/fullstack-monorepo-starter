"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Item } from "@starter/contracts";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export default function HomePage() {
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      const res = await fetch(`${API_URL}/v1/items`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { items: Item[] };
      setItems(data.items);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "โหลดข้อมูลไม่สำเร็จ");
    }
  }

  useEffect(() => {
    void loadItems();
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`${API_URL}/v1/items`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: title.trim(), note: note.trim() || undefined }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTitle("");
      setNote("");
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container">
      <h1>Fullstack Monorepo Starter</h1>
      <p className="muted">เทมเพลตตั้งต้น Next.js + Fastify + PostgreSQL + Socket.IO + Worker</p>

      <section className="card">
        <h2>เพิ่มรายการตัวอย่าง</h2>
        <form onSubmit={onSubmit}>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="ชื่อรายการ" required maxLength={120} />
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="หมายเหตุ (ไม่บังคับ)" rows={2} maxLength={500} />
          <button type="submit" disabled={busy}>{busy ? "กำลังบันทึก..." : "บันทึก"}</button>
        </form>
        {error && <p className="muted">ข้อผิดพลาด: {error}</p>}
      </section>

      <section className="card">
        <h2>รายการทั้งหมด ({items.length})</h2>
        {items.length === 0 ? (
          <p className="muted">ยังไม่มีรายการ</p>
        ) : (
          <ul className="list">
            {items.map(item => (
              <li key={item.id} className="item">
                <strong>{item.title}</strong>
                {item.note && <p className="muted">{item.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
