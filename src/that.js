// Câu lệnh biến ảnh render thành ảnh thật, kèm thêm cây, xe và người khi ảnh gốc còn trống. Viết tiếng Anh vì các dịch vụ AI hiểu tốt nhất.
export const KINDS = { factory: 'Nhà xưởng, nhà máy, kho', office: 'Văn phòng, trường học, bệnh viện', house: 'Nhà ở, biệt thự', tower: 'Chung cư, khách sạn, thương mại' };
export const LEVELS = { 0: 'Không thêm', 1: 'Ít', 2: 'Vừa', 3: 'Nhiều' };
export const REAL = { kind: 'factory', trees: 2, cars: 1, people: 1, ref: 0, note: '' };
const K = {
  factory: { b: 'the finished, operating factory', cars: ['one delivery truck and two parked cars', 'two or three delivery trucks near the loading area and a few parked cars', 'several delivery trucks near the loading area, a row of parked cars and some parked motorbikes'], who: 'workers in plain uniforms with safety helmets or office staff', trees: 'tropical street trees in even rows along the roads and fence, with low hedges and clean lawn' },
  office: { b: 'the finished building in daily use', cars: ['two parked cars', 'a few parked cars and one car on the road', 'a well-used car park, a few cars on the road and some parked motorbikes'], who: 'staff and visitors in ordinary office clothes', trees: 'tropical shade trees along the paths and road, with low hedges, flower beds and clean lawn' },
  house: { b: 'the finished house, newly lived in', cars: ['one parked car', 'one parked car and one parked motorbike', 'two parked cars and two parked motorbikes'], who: 'residents in ordinary casual clothes', trees: 'garden trees, shrubs and potted plants suited to a Vietnamese home, with neat lawn' },
  tower: { b: 'the finished building in daily use', cars: ['a few cars on the road', 'moderate traffic of cars and motorbikes on the road', 'busy but orderly city traffic of cars and motorbikes'], who: 'residents and passers-by in ordinary clothes', trees: 'mature tropical street trees along the pavement, with planters and low hedges' },
};
export function realPrompt(o = {}) {
  o = { ...REAL, ...o }; const k = K[o.kind] || K.factory, t = +o.trees, c = +o.cars, p = +o.people, add = [], not = [];
  if (t) add.push(`TREES: ${['a few', 'a natural number of', 'plenty of'][t - 1]} ${k.trees}. Every tree is different, with natural leaves and gaps, at a realistic height for the building. Plant only on soil, lawn or planters, never on a road, entrance or gate. Keep trees at the sides and edges so they never hide the main facade, signs or entrances.`);
  else not.push('trees');
  if (c) add.push(`VEHICLES: ${k.cars[c - 1]}. Correct real-world size against doors and lanes, wheels on the ground, inside lanes or parking bays, driving on the right-hand side, with clear empty road ahead of each moving vehicle. Real paint, no brand names, blank number plates. Never on grass or pavement, never blocking the entrance.`);
  else not.push('vehicles');
  if (p) add.push(`PEOPLE: ${['two or three', 'five to eight', 'ten to fifteen'][p - 1]} ${k.who}, small in the frame, standing or talking calmly in ones and twos on pavements and near entrances, not in mid-stride. Correct height (about 1.7 m against a 2.1 m door), normal bodies, nobody looking at the camera, nobody close to the camera.`);
  else not.push('people');
  const has = [t && 'trees', c && 'vehicles', p && 'people'].filter(Boolean), note = String(o.note || '').trim();
  return [
    `Edit ONLY the first image into a real photograph of ${k.b}, taken with a professional camera.${has.length ? ` The render is bare: you must also add ${has.join(', ').replace(/, ([^,]*)$/, ' and $1')} so the site looks alive.` : ''} The building design is locked.` + (+o.ref ? ' The second image is a finished photo of the same project from another angle: match its colours, light, weather, tree species, vehicle types and photographic look. Where both images show the same area, keep the same trees and vehicles there. Do not copy its camera angle.' : ''),
    note && `PROJECT COLOURS AND SIGNS: ${note}`,
    'LOCKED, copy exactly from the first image: camera position, framing, perspective, building shape and proportions, every window, door, louvre, panel, canopy, railing, roof line, fence, gate, road layout and road marking, all colours and all sign lettering. No new buildings or structures near the building.',
    add.length && `MUST ADD, clearly visible in the result. Anything already in the image stays where it is. Every added item has a shadow falling in the same direction as the building's shadows:\n${add.map(x => '- ' + x).join('\n')}\nIf the first image is an interior or a close-up, add only what could really be there.`,
    'SURROUNDINGS: where the ground or background is blank or a flat colour, complete it with natural lawn, a plain road and a distant hazy line of trees, keeping the horizon at the same height. Do not change any road or paving already drawn.',
    'CHANGE to look real: natural sharp grass, asphalt and paving with faint wear, metal with soft reflections, glass reflecting a real sky, soft-edged shadows with natural bounce light. The building is newly completed: clean walls, no stains, rubble or rust. Keep all straight edges of the building sharp and straight.',
    `Sunlight from the same direction as in the first image, neutral colours, soft thin clouds. ${not.length ? `Do not add ${not.join(' or ')}. ` : ''}No added text, no CGI look, no HDR.`,
  ].filter(Boolean).join('\n\n');
}
