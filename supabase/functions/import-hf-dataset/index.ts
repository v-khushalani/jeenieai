import { authorizeMaintenance } from "../_shared/adminGuard.ts";
// Import clean JEE/NEET datasets from Hugging Face datasets-server.
// Streams pages of 100 rows, normalizes, upserts chapters + topics, batch-inserts questions.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

interface DatasetConfig {
  id: string;
  hfDataset: string;
  hfConfig: string;
  hfSplit: string;
  source: string;
  isPyq: boolean;
  pyqExam: string | null;
  examRelevance: string[];
}

const DATASETS: Record<string, DatasetConfig> = {
  "grafite-jee": {
    id: "grafite-jee",
    hfDataset: "ruh-ai/grafite-jee-mains-qna-no-img",
    hfConfig: "default",
    hfSplit: "train",
    source: "grafite_jee_mains",
    isPyq: true,
    pyqExam: "jee_mains",
    examRelevance: ["JEE_MAINS"],
  },
};

// Normalize subject name from dataset → DB enum-friendly name
function normalizeSubject(raw: string): string {
  const s = (raw || "").trim().toLowerCase();
  if (s.startsWith("phys")) return "Physics";
  if (s.startsWith("chem")) return "Chemistry";
  if (s.startsWith("math")) return "Mathematics";
  if (s.startsWith("bio") || s.startsWith("zoo") || s.startsWith("bot")) return "Biology";
  return raw;
}

// Pull year out of "JEE Main 2024 (29 Jan Shift 1)" / paper_id strings
function parseYear(s: string | null | undefined): number | null {
  if (!s) return null;
  const m = String(s).match(/(19|20)\d{2}/);
  return m ? parseInt(m[0], 10) : null;
}

// Parse correct_option from dataset; can be "1"/"2"/"A"/"B" etc.
function normalizeCorrectOption(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim().toUpperCase();
  if (["A", "B", "C", "D"].includes(s)) return s;
  if (s === "1") return "A";
  if (s === "2") return "B";
  if (s === "3") return "C";
  if (s === "4") return "D";
  return null;
}

// Parse options field (can be array, JSON string, or {a,b,c,d} object)
function parseOptions(raw: unknown): { a: string; b: string; c: string; d: string } | null {
  if (!raw) return null;
  let val: any = raw;
  if (typeof val === "string") {
    try { val = JSON.parse(val); } catch { /* keep as string */ }
  }
  if (Array.isArray(val) && val.length >= 4) {
    return {
      a: String(val[0] ?? "").trim(),
      b: String(val[1] ?? "").trim(),
      c: String(val[2] ?? "").trim(),
      d: String(val[3] ?? "").trim(),
    };
  }
  if (typeof val === "object" && val !== null) {
    const a = val.A ?? val.a ?? val["1"] ?? val.option_a;
    const b = val.B ?? val.b ?? val["2"] ?? val.option_b;
    const c = val.C ?? val.c ?? val["3"] ?? val.option_c;
    const d = val.D ?? val.d ?? val["4"] ?? val.option_d;
    if (a && b && c && d) {
      return { a: String(a), b: String(b), c: String(c), d: String(d) };
    }
  }
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const denied = await authorizeMaintenance(req, corsHeaders);
  if (denied) return denied;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const body = await req.json().catch(() => ({}));
    const action = body.action || "import";
    const datasetId = body.datasetId || "grafite-jee";
    const cfg = DATASETS[datasetId];
    if (!cfg) return respond({ error: `Unknown dataset: ${datasetId}` }, 400);

    // ---------- ACTION: peek (returns total rows + sample) ----------
    if (action === "peek") {
      const url = `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(cfg.hfDataset)}&config=${cfg.hfConfig}&split=${cfg.hfSplit}&offset=0&length=3`;
      const res = await fetch(url);
      if (!res.ok) return respond({ error: `HF: ${res.status} ${await res.text()}` }, 502);
      const data = await res.json();
      return respond({
        success: true,
        total: data.num_rows_total ?? null,
        sample: (data.rows || []).slice(0, 3).map((r: any) => r.row),
      });
    }

    // ---------- ACTION: import ----------
    if (action !== "import") return respond({ error: `Unknown action: ${action}` }, 400);

    // Cache subjects
    const { data: subjects } = await supabase.from("subjects").select("id, name, code");
    const subjectIdByName = new Map<string, string>();
    for (const s of subjects || []) subjectIdByName.set(s.name.toLowerCase(), s.id);

    // Caches built up during the import
    const chapterCache = new Map<string, string>(); // key: subjectId|chapterName -> chapter_id
    const topicCache = new Map<string, string>();   // key: chapterId|topicName -> topic_id

    async function ensureChapter(subjectId: string, chapterName: string): Promise<string | null> {
      const cleanName = (chapterName || "").trim().slice(0, 200);
      if (!cleanName) return null;
      const key = `${subjectId}|${cleanName.toLowerCase()}`;
      if (chapterCache.has(key)) return chapterCache.get(key)!;

      // Try find existing
      const { data: existing } = await supabase
        .from("chapters")
        .select("id")
        .eq("subject_id", subjectId)
        .ilike("name", cleanName)
        .maybeSingle();
      if (existing?.id) {
        chapterCache.set(key, existing.id);
        return existing.id;
      }

      // Create new
      const { data: created, error } = await supabase
        .from("chapters")
        .insert({
          name: cleanName,
          chapter_name: cleanName,
          slug: `${slugify(cleanName)}-${slugify(subjectId.slice(0, 6))}`,
          subject_id: subjectId,
          class_level: 12,
          chapter_number: chapterCache.size + 1,
          display_order: chapterCache.size + 1,
          is_active: true,
          exam_relevance: cfg.examRelevance,
        })
        .select("id")
        .single();
      if (error || !created) {
        console.error("ensureChapter failed", cleanName, error);
        return null;
      }
      chapterCache.set(key, created.id);
      return created.id;
    }

    async function ensureTopic(chapterId: string, topicName: string): Promise<string | null> {
      const cleanName = (topicName || "").trim().slice(0, 200);
      if (!cleanName) return null;
      const key = `${chapterId}|${cleanName.toLowerCase()}`;
      if (topicCache.has(key)) return topicCache.get(key)!;

      const { data: existing } = await supabase
        .from("topics")
        .select("id")
        .eq("chapter_id", chapterId)
        .ilike("name", cleanName)
        .maybeSingle();
      if (existing?.id) {
        topicCache.set(key, existing.id);
        return existing.id;
      }

      const { data: created, error } = await supabase
        .from("topics")
        .insert({
          name: cleanName,
          topic_name: cleanName,
          slug: `${slugify(cleanName)}-${slugify(chapterId.slice(0, 6))}`,
          chapter_id: chapterId,
          display_order: topicCache.size + 1,
          is_active: true,
        })
        .select("id")
        .single();
      if (error || !created) return null;
      topicCache.set(key, created.id);
      return created.id;
    }

    // Streaming pagination over HF datasets-server
    const PAGE_SIZE = 100; // HF datasets-server hard limit
    const INSERT_BATCH = 500; // questions per DB insert
    const startOffset = body.startOffset ?? 0;
    const maxRows = body.maxRows ?? Infinity;

    let totalRows = 0;
    let imported = 0;
    let skipped = 0;
    const skipReasons: Record<string, number> = {};
    const bumpSkip = (r: string) => { skipReasons[r] = (skipReasons[r] || 0) + 1; skipped++; };

    let pendingInserts: any[] = [];

    async function flush() {
      if (pendingInserts.length === 0) return;
      const chunk = pendingInserts;
      pendingInserts = [];
      const { error } = await supabase.from("questions").insert(chunk);
      if (error) {
        console.error("Insert error:", error.message);
        // Push back so caller knows; but to keep moving, fall back to per-row insert
        for (const row of chunk) {
          const { error: e2 } = await supabase.from("questions").insert(row);
          if (e2) bumpSkip(`insert: ${e2.message.slice(0, 60)}`);
          else imported++;
        }
      } else {
        imported += chunk.length;
      }
    }

    let offset = startOffset;
    while (offset < maxRows) {
      const length = Math.min(PAGE_SIZE, maxRows - offset);
      const url = `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(cfg.hfDataset)}&config=${cfg.hfConfig}&split=${cfg.hfSplit}&offset=${offset}&length=${length}`;
      const res = await fetch(url);
      if (!res.ok) {
        const txt = await res.text();
        return respond({ error: `HF fetch failed at offset ${offset}: ${res.status} ${txt.slice(0, 200)}`, imported, skipped }, 502);
      }
      const data = await res.json();
      totalRows = data.num_rows_total ?? totalRows;
      const rows: any[] = (data.rows || []).map((r: any) => r.row);
      if (rows.length === 0) break;

      for (const r of rows) {
        // grafite schema: subject, chapter, topic, question, options, correct_option, answer, explanation, paper_id, question_type
        const subjectName = normalizeSubject(r.subject);
        const subjectId = subjectIdByName.get(subjectName.toLowerCase());
        if (!subjectId) { bumpSkip(`unknown subject: ${r.subject}`); continue; }

        const chapterId = await ensureChapter(subjectId, r.chapter);
        if (!chapterId) { bumpSkip("no chapter"); continue; }
        const topicId = r.topic ? await ensureTopic(chapterId, r.topic) : null;

        const opts = parseOptions(r.options);
        if (!opts) { bumpSkip("bad options"); continue; }

        const correct = normalizeCorrectOption(r.correct_option);
        if (!correct) { bumpSkip("bad correct_option"); continue; }

        const qText = String(r.question || "").trim();
        if (qText.length < 5) { bumpSkip("empty question"); continue; }

        pendingInserts.push({
          question: qText,
          question_text: qText,
          option_a: opts.a,
          option_b: opts.b,
          option_c: opts.c,
          option_d: opts.d,
          options: { A: opts.a, B: opts.b, C: opts.c, D: opts.d },
          correct_option: correct,
          correct_options: [correct],
          explanation: r.explanation || r.solution || null,
          subject: subjectName,
          subject_id: subjectId,
          chapter: r.chapter,
          chapter_id: chapterId,
          topic: r.topic || null,
          topic_id: topicId,
          difficulty: "Medium",
          exam: "JEE",
          year: parseYear(r.paper_id),
          source: cfg.source,
          is_pyq: cfg.isPyq,
          pyq_exam: cfg.pyqExam,
          pyq_year: parseYear(r.paper_id),
          pyq_session: r.paper_id || null,
          exam_relevance: cfg.examRelevance,
          question_type: "single_correct",
          is_active: true,
          is_verified: true,
          language: "en",
        });

        if (pendingInserts.length >= INSERT_BATCH) await flush();
      }

      offset += rows.length;
      if (rows.length < length) break; // dataset exhausted
    }

    await flush();

    return respond({
      success: true,
      datasetId,
      total_in_dataset: totalRows,
      imported,
      skipped,
      skipReasons,
      chapters_created: chapterCache.size,
      topics_created: topicCache.size,
    });
  } catch (err) {
    console.error("import-hf-dataset error:", err);
    return respond({ error: (err as Error).message }, 500);
  }
});
