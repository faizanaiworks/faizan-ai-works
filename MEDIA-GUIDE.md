# Adding videos and images (CMS)

Storage: the CMS (Sveltia) commits uploads to `public/uploads` in your GitHub repo, so files persist and are protected by your GitHub login. Limit is 25 MB per file in `public/admin/config.yml`. For bigger videos, host on YouTube, Vimeo or Cloudflare Stream and paste the link.

## Home hero (4 frames)
CMS > **Home hero videos**. Each frame has: MP4, optional WebM, optional smaller mobile video, poster image, alt text. Leave empty to keep the original animated frame. Videos are muted, loop, load only when visible, and stop with the Pause animation button, reduced-motion and data-saver settings. Master frame = 16:9, the three Reels = 9:16. Keep MP4 (H.264) under about 6 MB, 10-15 s.

## Services
CMS > **Services** > open a service > **Video and visual gallery**. Each item: title, caption, image/thumbnail, video file or link, embed URL (YouTube, Vimeo, Cloudflare Stream only), poster, captions (.vtt), shape. The gallery appears on that service page only, and only when it has items.

## Portfolio projects
CMS > **Portfolio projects**: Poster image, Video file/URL, Embed URL, Captions, Gallery (already existed). The project page now also shows the Embed URL when no video file is set.
