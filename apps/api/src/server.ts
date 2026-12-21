import Fastify from "fastify";
import cors from "@fastify/cors";
import postgres from "postgres";
import { CreateItemSchema } from "@starter/contracts";

const port = Number(process.env.API_PORT ?? process.env.PORT ?? 4000);
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";
const databaseUrl = process.env.DATABASE_URL;

const sql = databaseUrl ? postgres(databaseUrl, { max: 10 }) : null;
const memoryItems: Array<{ id: string; title: string; note: string | null; createdAt: string }> = [];

const app = Fastify({ logger: true });
await app.register(cors, { origin: webOrigin, credentials: true });

app.get("/health", async () => {
  let db = "memory";
  if (sql) {
    await sql`select 1`;
    db = "ok";
  }
  return { ok: true, db, timestamp: new Date().toISOString() };
});

app.get("/v1/items", async () => {
  if (sql) {
    const items = await sql`
      select id, title, note, created_at as "createdAt"
      from items
      order by created_at desc
      limit 100
    `;
    return { items };
  }
  return { items: memoryItems };
});

app.post("/v1/items", async (request, reply) => {
  const parsed = CreateItemSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: "INVALID_INPUT", issues: parsed.error.issues });
  }
  if (sql) {
    const [item] = await sql`
      insert into items (title, note)
      values (${parsed.data.title}, ${parsed.data.note ?? null})
      returning id, title, note, created_at as "createdAt"
    `;
    return reply.code(201).send(item);
  }
  const item = {
    id: crypto.randomUUID(),
    title: parsed.data.title,
    note: parsed.data.note ?? null,
    createdAt: new Date().toISOString(),
  };
  memoryItems.unshift(item);
  return reply.code(201).send(item);
});

const shutdown = async () => {
  await app.close();
  if (sql) await sql.end();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await app.listen({ port, host: "0.0.0.0" });
