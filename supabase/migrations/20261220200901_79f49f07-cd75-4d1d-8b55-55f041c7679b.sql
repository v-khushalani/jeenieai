ALTER TABLE public.topics
  ADD COLUMN IF NOT EXISTS topic_code text,
  ADD COLUMN IF NOT EXISTS exam_codes text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS syllabus_status text;

CREATE UNIQUE INDEX IF NOT EXISTS topics_chapter_topic_code_uidx
  ON public.topics (chapter_id, topic_code) WHERE topic_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS topics_topic_code_idx
  ON public.topics (topic_code) WHERE topic_code IS NOT NULL;