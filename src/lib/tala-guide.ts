export type TalaCategory = "Café" | "Restaurant" | "Museum" | "Cinema";
export type TalaDestination =
  | { type: "explore"; category?: TalaCategory; city?: string; query?: string }
  | {
      type:
        | "outing"
        | "outings"
        | "journal"
        | "photo"
        | "saved"
        | "map"
        | "planning";
    };

export type TalaReply = {
  text: string;
  actions: { label: string; to: TalaDestination }[];
};

export function readTalaQuestion(
  question: string,
  cities: readonly string[],
): TalaReply {
  const words = question
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
  const choices: TalaReply = {
    text: "I can help you find a place, plan an outing, or keep a memory. Which sounds good?",
    actions: [
      { label: "Explore places", to: { type: "explore" } },
      { label: "Plan an outing", to: { type: "outing" } },
      { label: "Open my journal", to: { type: "journal" } },
    ],
  };
  if (/^\s*(hi|hello|hey|kumusta|kamusta)(\s+tala)?[\s.!?]*$/.test(words))
    return {
      ...choices,
      text: "Hi! Glad you’re here. What would you like to do?",
    };
  if (/\b(photo|photos|picture|pictures|memory|memories)\b/.test(words))
    return {
      text: "You can add a photo to keep a memory from a place you visited.",
      actions: [
        { label: "Add a photo", to: { type: "photo" } },
        { label: "Open my journal", to: { type: "journal" } },
      ],
    };
  if (/\b(journal|reviewed|my reviews)\b/.test(words))
    return {
      text: "Your journal keeps your photos, reviews, and memories together.",
      actions: [{ label: "Open my journal", to: { type: "journal" } }],
    };
  if (/\b(saved|bookmarks?|favorites?|favourites?)\b/.test(words))
    return {
      text: "Your saved places are all in one spot.",
      actions: [{ label: "See saved places", to: { type: "saved" } }],
    };
  if (/\b(itinerary|planning studio)\b/.test(words))
    return {
      text: "Open the Planning Studio to build a day around the places you want to visit.",
      actions: [{ label: "Open Planning Studio", to: { type: "planning" } }],
    };
  if (/\b(my|upcoming|past) outings\b/.test(words))
    return {
      text: "Open Outings to pick up a plan you’ve already started.",
      actions: [{ label: "Open my outings", to: { type: "outings" } }],
    };
  if (/\b(plan\b|outing\b|day out\b|trip\b)/.test(words))
    return {
      text: "Start an outing with one stop. You can add more stops and invite someone as you go.",
      actions: [{ label: "Start an outing", to: { type: "outing" } }],
    };
  const category: TalaCategory | undefined = /\b(cafes?|coffee)\b/.test(words)
    ? "Café"
    : /\b(museums?|galleries)\b/.test(words)
      ? "Museum"
      : /\b(cinema|movies?|theaters?|theatres?)\b/.test(words)
        ? "Cinema"
        : /\b(restaurants?|food|eat|dinner|lunch|breakfast)\b/.test(words)
          ? "Restaurant"
          : undefined;
  const city = cities.find((name) =>
    ` ${words.replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ")} `.includes(
      ` ${name.toLowerCase()} `,
    ),
  );
  if (/\b(map|near me|nearby)\b/.test(words) && !category && !city)
    return {
      text: "Open the map to see nearby places, then use Near me if you want to share your location.",
      actions: [{ label: "Open the map", to: { type: "map" } }],
    };
  const namedPlace =
    !category &&
    !city &&
    question
      .trim()
      .match(/^(?:find|search for|look up)\s+(?:me\s+)?(.+?)\s*[?!]*$/i)?.[1];
  const query =
    namedPlace &&
    !/^(?:a |some |new )?(?:places?|somewhere)(?: to .+)?$/i.test(namedPlace)
      ? namedPlace
      : undefined;
  if (
    category ||
    city ||
    query ||
    /\b(find|explore|places?|discover)\b/.test(words)
  )
    return {
      text: query
        ? `I can search Dated for “${query}.”`
        : `I can show you ${category === "Café" ? "cafés" : category ? category.toLowerCase() + "s" : "places"}${city ? ` in ${city}` : ""}.`,
      actions: [
        { label: "See places", to: { type: "explore", category, city, query } },
      ],
    };
  return choices;
}
