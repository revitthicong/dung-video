// Kịch bản phim từ ảnh render. ai: cảnh nên biến thành clip bằng AI; p: câu lệnh (tiếng Anh vì các dịch vụ AI hiểu tốt nhất)
const KEEP = ' Keep the building exactly as in the image: same geometry, proportions, windows, railings, materials, colours, and all signage and logo lettering. No new structures, no text, no morphing, no cuts. Photorealistic architectural film, natural light, real-time speed.';
export const FILM = [
  { need: 'Toàn cảnh trên cao, sáng sớm', dur: 6, move: 'in', ai: 1, p: 'Slow, steady aerial drone shot gently moving forward toward the building in early morning light. Thin mist drifts near the ground, clouds move slowly, tree tops sway slightly.' },
  { need: 'Mặt đứng chính, ngang tầm mắt', dur: 6, move: 'in', ai: 1, p: 'Eye-level camera on a stabiliser moving slowly straight toward the main facade. Leaves sway in a light breeze, one pedestrian walks calmly across the foreground, soft reflections shift on the glass.' },
  { need: 'Góc chéo 3/4 bên ngoài', dur: 6, move: 'left', ai: 1, p: 'Slow lateral tracking shot from left to right with subtle natural parallax. A car passes smoothly on the street, tree shadows move softly on the ground.' },
  { need: 'Lối vào hoặc sảnh', dur: 5, move: 'in', ai: 1, p: 'Camera glides forward slowly toward the entrance at walking pace. A person walks in through the entrance, reflections move naturally on the glass.' },
  { need: 'Cận cảnh vật liệu, chi tiết', dur: 5, move: 'right' },
  { need: 'Nội thất 1: phòng khách hoặc không gian chính', dur: 4, move: 'in' },
  { need: 'Nội thất 2', dur: 4, move: 'left' },
  { need: 'Nội thất 3', dur: 4, move: 'out' },
  { need: 'Sân vườn, hồ nước hoặc tiện ích', dur: 6, move: 'right', ai: 1, p: 'Low, slow gliding camera move over the garden. Water ripples gently, grass and plants sway, people relax and stroll in the background.' },
  { need: 'Mặt đứng lúc chạng vạng, đã lên đèn', dur: 8, move: 'out', ai: 1, p: 'Very slow pull-back from the facade at dusk. Warm interior lights glow through the windows, faint silhouettes of people move inside, clouds drift across the darkening sky.' },
  { need: 'Toàn cảnh buổi tối', dur: 6, move: 'out', title: 1 },
];
export const prompt = s => (s?.p || 'Slow, smooth cinematic camera movement forward. Trees sway gently in a light breeze, thin clouds drift.') + KEEP;
