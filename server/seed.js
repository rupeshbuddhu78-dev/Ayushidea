// First-run content. Demo bikes are added once; the admin can edit or delete all of it.
import { Bike, Policy, WebsiteSettings } from './models/index.js';
import { POLICIES } from './seed-policies.js';

const photo = (file, credit, width = 960) => ({ url: `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`, publicId: '', credit: `${credit}, via Wikimedia Commons` });
const RULES = ['The rider named in the booking must be the one who rides', 'Helmets must be worn at all times', 'No racing, stunts or riding after drinking', 'Return the bike with the same fuel level', 'Tell us at once about any damage or breakdown'];
const DOCS = ['Original driving licence valid for this vehicle', 'Government photo ID', 'Address proof'];
const bike = (name, brand, category, modelYear, engineCc, mileage, power, gears, [daily, weekly, monthly, deposit], description, images, extra = {}) =>
  ({ name, brand, category, modelYear, engineCc, mileage, power, gears, fuel: 'Petrol', seats: 2, price: { daily, weekly, monthly }, deposit, description, images, rules: RULES, documents: DOCS, pickupLocation: 'Main store', available: true, demo: true, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), ...extra });

const BIKES = [
  bike('Royal Enfield Super Meteor 650', 'Royal Enfield', 'Cruiser', 2023, 648, 25, '47 PS', '6-speed manual', [2500, 15000, 45000, 8000], 'A long, low twin-cylinder cruiser with feet-forward pegs and a wide seat. Made for a full day on the highway.', [photo('Royal Enfield Super Meteor 650 (02).jpg', 'iMahesh, CC BY-SA 4.0'), photo('Royal Enfield Super Meteor 650 (01).jpg', 'iMahesh, CC BY-SA 4.0')], { featured: true }),
  bike('KTM 390 Adventure R', 'KTM', 'Adventure', 2025, 399, 28, '46 PS', '6-speed manual', [2400, 14400, 42000, 8000], 'Tall suspension, spoked wheels and knobbly tyres for the days when the road runs out.', [photo('KTM 390 Adventure R.jpg', '802xr, CC BY 4.0'), photo('KTM 390 Adventure R 2027.jpg', '802xr, CC BY 4.0')], { featured: true }),
  bike('Yamaha R15 V4', 'Yamaha', 'Sports', 2024, 155, 45, '18.4 PS', '6-speed manual', [1200, 7200, 20000, 4000], 'A light, fully faired sports bike with a quick-revving engine. Easy on fuel, quick through corners.', [photo('2024 Yamaha YZF-R15 155 (20241102).jpg', 'オーバードライブ83, CC BY-SA 4.0'), photo('2019 Yamaha YZF-R15.jpg', 'Chanokchon, CC BY-SA 4.0')], { featured: true }),
  bike('Harley-Davidson Iron 883', 'Harley-Davidson', 'Premium', 2012, 883, 20, '50 PS', '5-speed manual', [5500, 33000, 95000, 20000], 'Blacked-out V-twin with a low solo seat and the sound that goes with it.', [photo('Harley-davidson-sportster-iron-883.jpg', 'Alek Kirstein, CC BY-SA 2.0')], { featured: true, seats: 1 }),
  bike('Royal Enfield Classic 350', 'Royal Enfield', 'Cruiser', 2017, 346, 35, '20 PS', '5-speed manual', [1200, 7200, 21000, 4000], 'The thump everyone knows. Upright, relaxed and happy at 80 km/h all day.', [photo('Royal Enfield Classic 350 (2017 Model Year).jpg', 'Samihasib, CC BY-SA 4.0')], { featured: true }),
  bike('KTM 390 Duke', 'KTM', 'Sports', 2018, 373, 27, '43 PS', '6-speed manual', [1800, 10800, 30000, 6000], 'A sharp, light street bike with strong pull in every gear. Best for riders with some experience.', [photo('2018 KTM 390 Duke.jpg', 'PackMecEng, CC BY-SA 4.0'), photo('KTM 390 Duke 2017.jpg', 'Slink21, CC BY-SA 4.0')], { featured: true }),
  bike('Royal Enfield Himalayan 450', 'Royal Enfield', 'Adventure', 2024, 452, 30, '40 PS', '6-speed manual', [2000, 12000, 34000, 7000], 'Calm on broken roads and mountain passes, with a rack ready for luggage.', [photo('Royal-Enfield-Himalayan-450.jpg', 'Rouv1505, CC BY-SA 4.0'), photo('Royal Enfield Himalayan 450 Mana Black.jpg', 'MotorideSA, CC BY-SA 4.0')], { featured: true }),
  bike('Vespa Primavera', 'Vespa', 'Scooter', 2025, 125, 45, '10 PS', 'Automatic', [900, 5400, 15000, 3000], 'Steel body, automatic gearbox and plenty of style for the city.', [photo('Vespa Primavera Red.jpg', 'MotorideSA, CC BY-SA 4.0'), photo('Vespa Primavera 125 2023.jpg', '2022mmbcu, CC BY 4.0')], { featured: true }),
  bike('Triumph Bonneville T120', 'Triumph', 'Premium', 2017, 1200, 21, '80 PS', '6-speed manual', [5000, 30000, 88000, 18000], 'A modern classic with a big, smooth twin and heated grips.', [photo('2017 Bonneville T120 CSNDCC1.jpg', 'AmenMoto, CC BY-SA 4.0')]),
  bike('BMW G 310 GS', 'BMW', 'Adventure', 2022, 313, 30, '34 PS', '6-speed manual', [2000, 12000, 35000, 7000], 'A light adventure bike with an upright seat and easy controls, good for a first long tour.', [photo('Bmw g310gs blau.jpg', 'Bayahusa, CC BY-SA 4.0'), photo('BMW G310 GS 2023-08.jpg', 'Wikisympathisant, CC BY-SA 4.0')]),
  bike('Royal Enfield Interceptor 650', 'Royal Enfield', 'Cruiser', 2022, 648, 25, '47 PS', '6-speed manual', [2200, 13200, 39000, 7000], 'A twin-cylinder roadster with a flat bench seat and long chrome pipes.', [photo('Royal Enfield INT 650 motorcycle.jpg', 'Hu Nhu, CC BY-SA 4.0'), photo('Royal Enfield 650 Interceptor.jpg', 'Ofml, CC BY-SA 4.0')]),
  bike('Kawasaki Ninja 300', 'Kawasaki', 'Sports', 2015, 296, 28, '39 PS', '6-speed manual', [2000, 12000, 34000, 7000], 'A smooth parallel twin in full green race dress, comfortable enough for a weekend away.', [photo('Kawasaki ninja 300 se 2015.jpg', 'Bmwkawa, CC BY-SA 4.0'), photo('2014 Kawasaki Ninja 300.jpg', 'DestinationFearFan, CC BY-SA 4.0')]),
];

// Our own older sentences that are no longer true. Texts the owner has changed do not match and stay as they are.
const OUTDATED = [
  ['privacy-policy', '- This website uses one cookie, for the admin login only.', '- This website uses one cookie, to keep you logged in to your account.'],
  ['privacy-policy', '- Your name, mobile number, email, address and driving licence number when you book.', '- Your name, mobile number and email when you create an account. Your password is stored only in scrambled form.\n- Your address and driving licence number when you book.'],
  ['damage-and-accident-policy', '- You are responsible for damage caused during your rental that insurance does not cover.\n- We will show you the repair estimate.', '- The bike must come back without damage. If it is damaged during your rental, you pay the full cost of the repair or of the parts that must be replaced.\n- We take this from the deposit first. If the cost is higher, you pay the rest.\n- We will show you the repair bill or estimate.'],
];
const OLD_ANSWER = 'you can see the status under My Bookings with your booking ID and mobile number.', NEW_ANSWER = 'you can see the status in your account under My bookings.';

const AREA_FAQ = { q: 'Which areas of Patna do you cover?', a: 'Riders from all of Patna can book, including Boring Road, Kankarbagh, Bailey Road, Patna Junction, Danapur, Patliputra, Phulwari Sharif and Patna City. We rent only in Patna. Call us to agree on where you collect the bike.' };
const SITE = {
  name: 'BikeRent',
  heroTitle: 'Bike On Rent In Patna. Own The Road.',
  heroText: 'Bikes and scooters by the day, week or month, for all areas of Patna. See the full price before you book.',
  phone: '9341873833', whatsapp: '9341873833', address: 'Patna, Bihar',
  heroImages: [photo('Harley-davidson-sportster-iron-883.jpg', 'Alek Kirstein, CC BY-SA 2.0', 1280)],
  about: 'We rent motorcycles and scooters in Patna by the day, week and month.\n\nEvery bike on this website shows its rent, its refundable deposit, the documents you need and the days it is free. You send a booking request, we confirm it, and you pay when you collect the bike.',
  faqs: [
    { q: 'What do I need to rent a bike?', a: 'Your original driving licence valid for that vehicle, a government photo ID and address proof. Each bike page lists what is needed.' },
    AREA_FAQ,
    { q: 'When do I pay?', a: 'You pay the rent and the refundable deposit when you collect the bike. No payment is taken on this website.' },
    { q: 'Is my booking final as soon as I send it?', a: 'No. It starts as Pending. We check it and confirm it, and you can see the status in your account under My bookings.' },
    { q: 'How is the rent worked out?', a: 'By days. A stay of 7 days uses the weekly price and 30 days the monthly price, and you are never charged more than the next bigger plan.' },
    { q: 'Can I cancel?', a: 'Yes. Call or message us with your booking ID. The cancellation policy lists the details.' },
  ],
};

export async function seed() {
  await WebsiteSettings.updateOne({ key: 'site' }, { $setOnInsert: SITE }, { upsert: true });
  await Promise.all(POLICIES.map((p, order) => Policy.updateOne({ slug: p.slug }, { $setOnInsert: { title: p.title, body: p.body, order: p.order ?? order } }, { upsert: true })));
  for (const [slug, from, to] of OUTDATED) {
    const p = await Policy.findOne({ slug }).lean();
    if (p?.body.includes(from)) await Policy.updateOne({ slug, body: p.body }, { $set: { body: p.body.replace(from, () => to) } });
  }
  const site = await WebsiteSettings.findOne({ key: 'site' }).lean();
  if (site.faqs?.some((f) => f.a.includes(OLD_ANSWER))) await WebsiteSettings.updateOne({ key: 'site' }, { $set: { faqs: site.faqs.map((f) => ({ q: f.q, a: f.a.replace(OLD_ANSWER, NEW_ANSWER) })) } });
  // Once: contact number and Patna texts for a website that started without them. Anything the owner has written stays.
  if (!site.patnaAdded) {
    const old = { phone: '', whatsapp: '', address: '', heroTitle: 'Find Your Ride. Own The Road.', heroText: 'Pick a bike, choose your dates and see the full price before you book.', about: SITE.about.replace('scooters in Patna by', 'scooters by') };
    for (const k of Object.keys(old)) await WebsiteSettings.updateOne({ key: 'site', [k]: old[k] }, { $set: { [k]: SITE[k] } });
    const { faqs = [] } = await WebsiteSettings.findOne({ key: 'site' }).lean();
    if (!faqs.some((f) => f.q === AREA_FAQ.q)) await WebsiteSettings.updateOne({ key: 'site' }, { $set: { faqs: [...faqs, AREA_FAQ] } });
    await WebsiteSettings.updateOne({ key: 'site' }, { $set: { patnaAdded: true } });
  }
  // The flag is claimed first, so demo bikes never come back after the admin deletes them.
  const first = await WebsiteSettings.findOneAndUpdate({ key: 'site', demoAdded: { $ne: true } }, { $set: { demoAdded: true } });
  if (first && !(await Bike.countDocuments({}))) {
    const start = Date.now();
    await Bike.insertMany(BIKES.map((b, i) => ({ ...b, createdAt: new Date(start + i * 1000) })));
  }
}
