// Tạo clip bằng Kling 3.0 qua fal.ai. Khoá chỉ nằm trong trình duyệt, không ghi vào file dự án.
import { createFalClient } from '@fal-ai/client';
export const MODELS = {
  standard: { name: 'Tiêu chuẩn (để thử)', usd: 0.084, ep: 'fal-ai/kling-video/v3/standard/image-to-video' },
  pro: { name: 'Pro (bản chính)', usd: 0.112, ep: 'fal-ai/kling-video/v3/pro/image-to-video' },
};
const LS = 'dungvideo.falkey'; let key = ''; try { key = localStorage.getItem(LS) || ''; } catch { }
export const getKey = () => key, remembered = () => { try { return !!localStorage.getItem(LS); } catch { return false; } };
export function setKey(k, keep) { key = k.trim(); try { if (keep && key) localStorage.setItem(LS, key); else localStorage.removeItem(LS); } catch { } }
const cli = () => createFalClient({ credentials: key, suppressLocalCredentialsWarning: true });
export async function submit(q, { start, end, prompt, seconds }) {
  const f = cli(), up = b => f.storage.upload(b, { lifecycle: { expiresIn: '1d' } });
  const input = { start_image_url: await up(start), prompt, duration: String(seconds), generate_audio: false, negative_prompt: 'warped building, morphing geometry, distorted text, flickering lines, extra windows, blur, distort, low quality' };
  if (end) input.end_image_url = await up(end);
  const r = await f.queue.submit(MODELS[q].ep, { input, storageSettings: { expiresIn: '7d' } }); return { id: r.request_id, ep: MODELS[q].ep };
}
export const status = async j => (await cli().queue.status(j.ep, { requestId: j.id })).status;
export const result = async j => (await cli().queue.result(j.ep, { requestId: j.id })).data.video.url;
export const cancel = j => cli().queue.cancel(j.ep, { requestId: j.id });
export function explain(e) {
  const d = e?.body?.detail, m = typeof d === 'string' ? d : Array.isArray(d) ? d.map(x => x.msg).join('; ') : e?.message || String(e);
  if (/balance|locked|billing/i.test(m)) return 'Tài khoản fal.ai hết tiền, hãy nạp thêm.';
  if (e?.status === 401 || e?.status === 403) return 'Khoá fal.ai không đúng hoặc không có quyền.';
  if (e?.status === 429) return 'Đang gửi quá nhiều yêu cầu, hãy đợi một lát.';
  if (/failed to fetch|network/i.test(m)) return 'Không kết nối được tới fal.ai. Kiểm tra mạng hoặc tường lửa.';
  return m;
}
