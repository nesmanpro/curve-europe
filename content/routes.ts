/** Routes published with a GPX. `file` lives in public/gpx. */
export type RouteEntry = { slug: string; file: string; title: string; surface: string; unpaved: number; description: string[] };

export const routes: RouteEntry[] = [
  {
    slug: "la-ruta-de-las-tortugas",
    file: "la-ruta-de-las-tortugas.gpx",
    title: "La Ruta de Las Tortugas",
    surface: "Mixed surfaces",
    unpaved: 36,
    description: [
      "Classic Malaga gravel loop starting and finishing from the centre of town! Designed by the Curve Cycling squad. Expect mixed surfaces, bike paths, short climbs, fun descents, gentle gravel. If you're riding this loop feel free to drop into Casa Curve for a complimentary coffee!",
      "A note of caution, there are some rain affected areas on this route. The worst being at KM34. If there has been rain in the recent days it is best to hit the tarmac at Casa Curve (KM32 via the singletrack exit) to ride tarmac until hitting the beach front.",
      "Enjoy the ride!",
    ],
  },
  {
    slug: "gravel-de-junio",
    file: "gravel-de-junio.gpx",
    title: "Gravel de Junio",
    surface: "Mixed surfaces",
    unpaved: 33,
    description: ["It's a BIG day out with a lunch stop halfway through, before some nice fun flowing trails to get back to Casa Curve for a cold beer!"],
  },
  {
    slug: "tcr-training-camp-saturday",
    file: "tcr-training-camp-saturday.gpx",
    title: "TCR Training Camp - Saturday",
    surface: "Mostly paved",
    unpaved: 14,
    description: [
      "This is the long ride from our TCR X CURVE Training Camp. We hosted the camp in April, 2026 and took participants on a guided long weekend of training for the TCR. This route, takes in a few gravel parcours in true TCR style. It's a full day's ride.",
      "It's rideable on a road bike, but pay attention to weather conditions. We recommend at least 32mm tyres if taking on this route.",
    ],
  },
  {
    slug: "fiesta-de-navidad",
    file: "fiesta-de-navidad.gpx",
    title: "Fiesta de Navidad",
    surface: "Mixed surfaces",
    unpaved: 41,
    description: ["A short ride to stretch the legs before rolling directly into Casa Curve."],
  },
];
