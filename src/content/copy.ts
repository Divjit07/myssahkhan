/**
 * All on-page copy lives here (not scattered through components) so edits
 * don't require touching layout/animation code. See README "Copy edits".
 */

export const site = {
  name: "Myssah",
  tagline: "Nightingale of the East",
  positioning: "Bollywood, Pakistani & Hollywood crossover performer.",
  phone: "+1 416-456-7067",
  phoneHref: "tel:+14164567067",
  email: "myssahworld@gmail.com",
  emailHref: "mailto:myssahworld@gmail.com",
};

export const socials = [
  { label: "Facebook", href: "https://facebook.com/myssahworld" },
  { label: "Instagram", href: "https://instagram.com/myssahofficial" },
  { label: "YouTube", href: "https://youtube.com/myssahofficial" },
  { label: "X", href: "https://twitter.com/myssahofficial" },
];

export const hero = {
  eyebrow: "Singer · Performer · Recording Artist",
  headline: "MYSSAH",
  statement: "A Canadian voice bringing Bollywood, Pakistani, and Hollywood sound to stages worldwide.",
  cta: "Book Myssah",
};

export const story = {
  eyebrow: "The Story",
  heading: "Nightingale of the East",
  // Rewritten from the old about.html bio into premium editorial copy (~150 words).
  paragraphs: [
    "Myssah is a Canadian singer and performer whose voice moves fluidly between the romance of Bollywood, the soul of Pakistani classics, and the polish of Hollywood crossover pop. Raised between cultures, she built a sound that feels equally at home in a wedding hall in Toronto and a concert stage in Dubai.",
    "Her rise carried her from South Asian community stages to sharing the bill with icons of the industry. That arc culminated on the IIFA green carpet in Toronto — a milestone that marked her arrival on the international stage. Every performance since has been built on the same instinct: meet the room, read the moment, deliver a show people remember.",
    "Today Myssah performs across continents for audiences who want more than a cover set — they want a voice that understands both where the music comes from and where it's going.",
  ],
  countries: ["Canada", "United States", "UAE", "India", "Pakistan", "United Kingdom", "Malaysia", "Dominican Republic"],
};

export const stage = {
  eyebrow: "The Stage",
  heading: "Shared stages, proven stature",
  highlights: [
    { label: "IIFA Green Carpet", detail: "Toronto — walked among Bollywood's biggest names" },
    { label: "Hollywood Debut", detail: "Crossover performance introducing Myssah to Western audiences" },
    { label: "Canada–USA Tour", detail: "Multi-city run across North American markets" },
  ],
  artists: [
    "Kumar Sanu",
    "Atif Aslam",
    "Ali Zafar",
    "Jay Sean",
    "RDB",
    "Apache Indian",
    "Pankaj Udhas",
    "Stereo Nation",
  ],
};

export interface VideoEntry {
  title: string;
  /**
   * YouTube video ID. `null` = final selection pending client confirmation
   * (PRD Open Question #1). Three IDs below are carried over from the old
   * site's homepage embeds as a provisional demo of the facade/modal
   * pattern — the title pairing is NOT confirmed and must be verified
   * before launch.
   */
  videoId: string | null;
  confirmed: boolean;
}

export const music = {
  eyebrow: "The Music",
  heading: "Watch the performance",
  videos: [
    { title: "Rashke Qamar", videoId: "1Xw0eUtVmLI", confirmed: false },
    { title: "Tum Hi Ho", videoId: "mVrC0gvAPX4", confirmed: false },
    { title: "Ae Dil Hai Mushkil", videoId: "5P21s9rQm0M", confirmed: false },
    { title: "Mera Pyar", videoId: null, confirmed: false },
    { title: "Boom Boom", videoId: null, confirmed: false },
    { title: "Rather Be", videoId: null, confirmed: false },
  ] satisfies VideoEntry[],
  // Placeholder — official artist profile links pending (Open Question #2).
  streaming: [
    { label: "Spotify", href: "https://open.spotify.com/search/myssah" },
    { label: "Apple Music", href: "https://music.apple.com/search?term=myssah" },
    { label: "YouTube", href: "https://youtube.com/myssahofficial" },
  ],
};

export const gallery = {
  eyebrow: "The Lens",
  heading: "On stage, in frame",
};

export const invitation = {
  eyebrow: "The Invitation",
  heading: "Bring Myssah to your stage",
  statement: "Weddings, corporate galas, concerts, festivals — booked worldwide.",
  cta: "Book Myssah",
};

export const footer = {
  credit: "Site design & build by Div",
};

export const bookingCopy = {
  eyebrow: "Booking Inquiry",
  heading: "Let's plan your event",
  statement:
    "Tell us about your event and we'll get back to you within 2 business days with availability and a quote.",
  successHeading: "Inquiry received",
  successBody:
    "Thank you — your booking inquiry is in Myssah's inbox. Expect a reply within 2 business days. For anything urgent, call or email directly below.",
  errorHeading: "Something went wrong",
  errorBody: "Your inquiry wasn't sent. Your answers are saved — try again, or reach out directly.",
};
