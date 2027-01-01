-- Limit news publishing and media uploads to explicitly designated administrators.
GRANT INSERT (title, description, image_url, video_url, published_at)
  ON public.news TO authenticated;

DROP POLICY IF EXISTS "news_admin_insert" ON public.news;
CREATE POLICY "news_admin_insert" ON public.news
FOR INSERT TO authenticated
WITH CHECK (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'news-media',
  'news-media',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "news_media_admin_upload" ON storage.objects;
CREATE POLICY "news_media_admin_upload" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'news-media'
  AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

DROP POLICY IF EXISTS "news_media_admin_cleanup" ON storage.objects;
CREATE POLICY "news_media_admin_cleanup" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'news-media'
  AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);
