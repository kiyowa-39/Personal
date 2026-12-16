import type { Profile } from "../types";

/** The About Me page. Edit these fields to update the profile and its contact links. */
export const profileData: Profile = {
  name: "Kiyo",
  tagline: "Student, tinkerer, and builder of small worlds.",
  bio: [
    "Hi, I'm Kiyo. Welcome to my interactive portfolio: explore the locations, talk to the residents, and open the Show and Story sections for my writeups and notes.",
    "Everything here is driven by plain data files and Markdown, so new characters, places, missions and articles can be added without touching the interface code.",
  ],
  skills: [
    { group: "Languages", items: ["TypeScript", "Python", "C"] },
    { group: "Interests", items: ["Web security", "CTFs", "Game interfaces"] },
  ],
  links: [
    { label: "GitHub", url: "https://github.com/kiyowa-39" },
    // Links with an empty url are hidden until you fill them in.
    { label: "Email", url: "" },
    { label: "LinkedIn", url: "" },
  ],
};
