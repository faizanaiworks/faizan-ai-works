/** Safe helpers for CMS-supplied video links. Only well-known video hosts may be embedded. */
export interface Embed { src: string; thumb?: string; host: string }

export function toEmbed(raw?: string): Embed | undefined {
  if (!raw) return undefined;
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return undefined; }
  if (u.protocol !== 'https:') return undefined;
  const h = u.hostname.replace(/^www\./, '');
  if (h === 'youtu.be' || h === 'youtube.com' || h === 'm.youtube.com' || h === 'youtube-nocookie.com') {
    let id = '';
    if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (u.pathname.startsWith('/embed/') || u.pathname.startsWith('/shorts/')) id = u.pathname.split('/')[2];
    else id = u.searchParams.get('v') || '';
    if (!/^[\w-]{6,15}$/.test(id)) return undefined;
    return { src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`, thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, host: 'youtube' };
  }
  if (h === 'vimeo.com' || h === 'player.vimeo.com') {
    const id = (u.pathname.match(/(\d{5,})/) || [])[1];
    if (!id) return undefined;
    return { src: `https://player.vimeo.com/video/${id}?autoplay=1`, host: 'vimeo' };
  }
  if (h === 'iframe.videodelivery.net' || h.endsWith('.cloudflarestream.com')) {
    return { src: u.toString(), host: 'cloudflare' };
  }
  return undefined;
}

export const videoType = (p?: string) =>
  /\.webm(\?|$)/i.test(p || '') ? 'video/webm' : /\.(ogv|ogg)(\?|$)/i.test(p || '') ? 'video/ogg' : 'video/mp4';
