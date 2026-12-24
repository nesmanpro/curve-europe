/**
 * Rides, camps and expeditions.
 *
 * To publish a new one, add an object to `rides`. To attach a route, drop the
 * .gpx in public/gpx, register it in content/routes.ts and set `route` here:
 * map, profile, distance, climbing and download all come from the file.
 * Past events drop off the calendar by themselves.
 */
export type RideKind = "weekly" | "social" | "camp" | "expedition";

export type Ride = {
  slug: string;
  title: string;
  kind: RideKind;
  /** ISO dates, Europe/Madrid. Weekly rides have none. */
  start?: string;
  end?: string;
  when: string;
  meta?: string;
  summary: string;
  body: string[];
  facts?: [string, string][];
  included?: string[];
  image?: string;
  route?: string;
  signup?: { label: string; href: string };
};

const cdn = (f: string) => `https://curvecycling.eu/cdn/shop/files/${f}`;

export const WAIVER = "https://www.curvecycling.com/pages/ride-event-need-to-know";
export const STRAVA = "https://www.strava.com/clubs/1983675";

export const rides: Ride[] = [
  {
    slug: "la-ruta-de-las-tortugas",
    title: "La Ruta de Las Tortugas",
    kind: "weekly",
    when: "Every Friday",
    meta: "Social gravel",
    summary: "Malaga's weekly gravel ride! Celebrate the end of the week with a fun and flowy ride with mixed surfaces, perfect for your gravel bike.",
    body: [
      "Malaga's weekly gravel ride! Celebrate the end of the week with a fun and flowy ride with mixed surfaces, perfect for your gravel bike. It's a social loop where we ride together (no drop).",
      "Starting and finishing from Recyclo bike cafe. When we finish, it's time for burgers and beers!",
    ],
    facts: [["Meet up", "4.30pm"], ["Roll-out", "5.00pm"], ["Start and finish", "Recyclo bike cafe"]],
    image: cdn("DSC01826.jpg"),
    route: "la-ruta-de-las-tortugas",
    signup: { label: "Join the Strava club", href: STRAVA },
  },
  {
    slug: "ronda-flash-packing",
    title: "Ronda Flash Packing",
    kind: "social",
    start: "2027-01-16",
    end: "2027-01-17",
    when: "16th - 17th January",
    meta: "~100km each day",
    summary: "The Curve Malaga team is hosting a Flash Packing ride from Malaga to Ronda, and back!",
    body: [
      "The Curve Malaga team is hosting a Flash Packing ride from Malaga to Ronda, and back! ~100km each day",
      "What is Flash Packing? Flash packing is a lightweight bikepacking style ride. Where you just carry the essentials for an overnight stay, then ride home again the following day. All you need to carry on your bike is some clothes, toiletries. Enough for you to have dinner and go to sleep.",
      "This is the perfect ride for someone interested in getting into bikepacking, without the stress of hauling tents, stoves, etc! We do have Tailfin bikepacking bags for rent!",
    ],
    image: cdn("Curve_EU_Dealers_Summit-90.jpg"),
    signup: { label: "Sign up", href: "https://www.grouprides.cc/rides/flash-packing-malaga-to-ronda-2027-01-16" },
  },
  {
    slug: "winter-sun-training-camp",
    title: "Winter Sun Training Camp",
    kind: "camp",
    start: "2027-02-11",
    end: "2027-02-14",
    when: "11th - 14th February",
    meta: "Pan Celtic X CURVE",
    summary: "A long weekend of riding, good food, and good times in Malaga!",
    body: [
      "Someone once told me (and I can't for the life of me remember who — or was it just the voice inside my head? ) that we'd never convince people to leave behind the cold, dark and wet winter weather and head to Málaga to ride their bikes.",
      "I mean, who in their right mind would want a few days in the Spanish sunshine, riding stunning roads and gravel, exploring the mountains, drinking beers with the CURVE crew and generally having a bloody good time?",
      "A long weekend of riding, good food, and good times in Malaga!",
    ],
    image: cdn("Curve_EU_Dealers_Summit-54.jpg"),
    signup: {
      label: "Book your spot",
      href: "https://3decfbe8.sibforms.com/serve/MUIFAFOeWUi42D_OiryrmGJT97v-uJNMXBbMjeItmtDZz26MhmgHTj736wcDWkpIPH0a8HG_RTZRR7MEPtqQLGHm-PH5svAix8qhQbwxgV1g-xqHFXfdx4yauc31CfEdyma4eib5cdd0P6m5fIkhAAvC0UpMfJH1CRlTYhknkhRNXtKFES7dQVj_PlAUxuwI0c6UFFtpKqQtD_FP",
    },
  },
  {
    slug: "malaga-gravel-expedition",
    title: "Malaga Gravel Expedition",
    kind: "expedition",
    start: "2027-05-15",
    end: "2027-05-22",
    when: "15th - 22nd May",
    meta: "7 day supported gravel tour",
    summary: "May of 2027 will see the Curve Expedition team unveil their first \"home\" expedition. The Expedition will start and finish from our European HQ in Malaga, Spain.",
    body: [
      "You can expect to visit some of Andalusia's most special towns. Places filled with history of different cultures over many thousands of years. Exquisite restaurants, architecture, historical tales and traditions. These are places our team have visited on their own adventures over the years and had their own special experiences. They now form part of this expedition.",
      "From our Malaga based HQ, we are well equipped to support this expedition. With vehicles, mechanics, and many local resources. Our HQ is home to many rental bikes, ready to shred the Andalusian gravel. Everything from beginning to end will be handled by Curve, airport transfers, accommodation, restaurants, routes, etc.",
    ],
    facts: [["Every day", "100km, ~1000m"], ["Surface", "Predominantly gravel roads"], ["Start and finish", "Casa Curve, Malaga"]],
    included: ["Airport transfers", "Accommodation", "Breakfast, lunch, dinner included", "Local specialty restaurants", "Vehicles and mechanics", "Routes"],
    image: cdn("Curve_Malaga_Grand_Opening_Weekend-84.jpg"),
    signup: { label: "Malaga Expedition sign up", href: "https://www.curvecycling.com/products/malaga-expedition" },
  },
  {
    slug: "gravel-de-junio",
    title: "Gravel de Junio",
    kind: "social",
    start: "2027-06-12",
    when: "Saturday 12th June",
    summary: "Join us for the last big ride before Summer really kicks in for the season.",
    body: [
      "The Curve Malaga team is hosting our monthly ride for June. Gravel de Junio! Join us for the last big ride before Summer really kicks in for the season.",
      "It's a BIG day out with a lunch stop halfway through, before some nice fun flowing trails to get back to Casa Curve for a cold beer!",
    ],
    image: cdn("DSC00169.jpg"),
    route: "gravel-de-junio",
    signup: { label: "Sign up", href: "https://www.grouprides.cc/rides/gravel-de-junio-2027-06-12" },
  },
  {
    slug: "peregrinaje-de-pitu",
    title: "Peregrinaje de Pitu",
    kind: "social",
    start: "2027-09-25",
    when: "Saturday 25th September",
    meta: "140km 4000m approx.",
    summary: "Our annual Pilgrimage to the top of Sierra Nevada. Europe's highest paved road!",
    body: [
      "The Curve Malaga team is hosting our annual Pilgrimage to the top of Sierra Nevada. Europe's highest paved road! Pitu, our head mechanic will be leading the pilgrimage. A BIG day on the bike with plenty of climbing, but it's the best time of the year to see this amazing mountain before the snow covers it for the Winter season.",
      "Accommodation and transport home to Malaga is self arranged - we will organise a restaurant for us all to share dinner together in Sierra Nevada.",
    ],
    image: cdn("DSC01297.jpg"),
    signup: { label: "Sign up", href: "https://www.grouprides.cc/rides/peregrinaje-de-pitu-malaga-to-sierra-nevada-2027-09-25" },
  },
  {
    slug: "toca-la-roca",
    title: "Toca La Roca",
    kind: "social",
    start: "2027-10-23",
    when: "Saturday 23rd October",
    meta: "220km 3500m approx.",
    summary: "From Malaga to the rock of Gibraltar. A beautiful day out, seeing the sun rise from the bike.",
    body: [
      "The Curve Malaga team is hosting our annual Toca la Roca event. From Malaga to the rock of Gibraltar. A beautiful day out, seeing the sun rise from the bike, passing through Ronda before finally performing the ceremony of touching the rock and having a pint in Gibraltar. Do it in one big push, or take your time over 2 days to touch the rock, up to you!",
      "Accommodation and transport home to Malaga is self arranged - we will organise a restaurant for us all to share dinner together in Gibraltar.",
    ],
    image: cdn("DSC00322.jpg"),
    signup: { label: "Sign up", href: "https://www.grouprides.cc/rides/toca-la-roca-2027-10-23" },
  },
  {
    slug: "kevins-cumpleanos",
    title: "Kevin's Cumpleaño",
    kind: "social",
    start: "2027-11-20",
    when: "Saturday 20th November",
    summary: "It's Kevin's birthday, international superstar, world traveller, and all around legend!",
    body: [
      "It's Kevin's birthday, international superstar, world traveller, and all around legend! We celebrate 11 years of Kevin with a fun, social gravel ride on some Malaga trails!",
      "Beers, and BBQ at Casa Curve to finish!",
    ],
    image: cdn("Curve_Malaga_Grand_Opening_Weekend-20.jpg"),
    signup: { label: "Sign up", href: "https://www.grouprides.cc/rides/kevin's-birthday-ride-gravel-social-2027-11-20" },
  },
];

export const saveTheDates = [
  { title: "Flashpack to Antequera", when: "19-20 Feb 2027", start: "2027-02-19", end: "2027-02-20", note: "Gravel" },
  { title: "Border Run", when: "3-4 April 2027", start: "2027-04-03", end: "2027-04-04", note: "1Y anniversary of Curve Malaga! 450km all-road journey to Portugal border" },
];

export const getRide = (slug: string) => rides.find((r) => r.slug === slug);

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
export const isUpcoming = (r: { start?: string; end?: string }) => !r.start || (r.end ?? r.start) >= today();
export const upcoming = () =>
  rides.filter((r) => r.start && isUpcoming(r)).sort((a, b) => a.start!.localeCompare(b.start!));
export const weekly = () => rides.filter((r) => r.kind === "weekly");
