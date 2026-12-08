export const templateOptions = {
  creator: [
    { id: "creator", name: "Creator", description: "Expressive layout for channels and featured work." },
    { id: "studio", name: "Studio", description: "A calm editorial layout for your creative portfolio." },
    { id: "midnight", name: "Midnight", description: "A dark profile with a focused, modern feel." },
    { id: "clean", name: "Essential", description: "A simple, versatile layout for your creative links." },
  ],
  professional: [
    { id: "professional", name: "Professional", description: "A clear layout for experience and expertise." },
    { id: "clean", name: "Essential", description: "A simple, versatile profile for your work." },
    { id: "midnight", name: "Midnight", description: "A dark, polished presentation for your profile." },
  ],
  business: [
    { id: "business", name: "Business", description: "A structured layout for people and company details." },
    { id: "professional", name: "Professional", description: "A clean, confident layout for business teams." },
    { id: "studio", name: "Studio", description: "A refined layout for brands and service businesses." },
  ],
};

export const profileColors = [
  { name: "Sage", value: "#788879" },
  { name: "White", value: "#ffffff" },
  { name: "Black", value: "#252b29" },
  { name: "Red", value: "#a3423b" },
  { name: "Green", value: "#32765a" },
  { name: "Blue", value: "#425f93" },
];

export function getAccentTextColor(hex = "#788879") {
  const value = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : "788879";
  const channels = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
  const luminance = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return (0.2126 * luminance[0] + 0.7152 * luminance[1] + 0.0722 * luminance[2]) > 0.42 ? "#202b27" : "#ffffff";
}

export function getReadableAccent(hex = "#788879", theme = "clean") {
  const palette = {
    "#788879": ["#526b55", "#b3c0aa"],
    "#ffffff": ["#526b55", "#ffffff"],
    "#252b29": ["#252b29", "#f1f0e9"],
    "#a3423b": ["#8a302b", "#efaaa3"],
    "#32765a": ["#276247", "#92d3ad"],
    "#425f93": ["#39537f", "#a8bee9"],
  };
  const colors = palette[String(hex || "").toLowerCase()] || palette["#788879"];
  return theme === "midnight" ? colors[1] : colors[0];
}
