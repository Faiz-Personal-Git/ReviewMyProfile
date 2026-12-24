export const CREATOR_TOUR_STEPS = [
  {
    id: "preview",
    title: "Quick preview",
    description:
      "Your profile as you edit it — every change shows up here instantly. Visitors only see it once you save; 'Live page' opens the published version.",
    selectors: ['[data-tour="preview"]'],
    preferredSide: "left",
    padding: 8,
    radius: 34,
    builderTab: "content",
  },
  {
    id: "header",
    title: "Your content",
    description:
      "Header, cover photo, links, social, and body sections all live here. Edit anything and watch the phone preview update live.",
    selectors: ['[data-tour="header"]'],
    preferredSide: "top",
    padding: 6,
    radius: 22,
    builderTab: "content",
  },
  {
    id: "templates",
    title: "Quick styles",
    description:
      "Change the entire look in one click — ready-made theme combos, live-previewed with your own content.",
    selectors: ['[data-tour="templates"]'],
    preferredSide: "bottom",
    padding: 6,
    radius: 22,
    illustration: "styles",
    builderTab: "content",
  },
  {
    id: "first-link",
    title: "Tap to edit",
    description:
      "Tap anywhere on a field or hit the pencil icon to open its editor, change labels, or switch between Main and Social.",
    selectors: ['[data-tour="first-link"]', '[data-tour="links-card"]'],
    preferredSide: "bottom",
    padding: 6,
    radius: 16,
    illustration: "tap",
    builderTab: "content",
  },
  {
    id: "body-sections",
    title: "Drag to reorder",
    description:
      "Drag cards or link rows by the handle to reorder how they appear on your card, or pick a Display-as layout.",
    selectors: ['[data-tour="body-sections"]'],
    preferredSide: "top",
    padding: 6,
    radius: 22,
    illustration: "drag",
    builderTab: "content",
  },
  {
    id: "add-field",
    title: "Add more",
    description:
      "Use '+ Add' to add more links, socials, or existing Creator sections to your profile.",
    selectors: ['[data-tour="add-field"]', '[data-tour="add-body-field"]'],
    preferredSide: "top",
    padding: 6,
    radius: 16,
    illustration: "add",
    builderTab: "content",
  },
  {
    id: "design-tab",
    title: "Design tab",
    description:
      "Templates, colors, dark mode, floating CTAs, corners and fonts all live here.",
    selectors: ['[data-tour="design-tab"]'],
    preferredSide: "bottom",
    padding: 5,
    radius: 14,
    builderTab: "content",
  },
  {
    id: "save",
    title: "Save",
    description:
      "All done? Save your changes from here to publish them to your live profile.",
    selectors: ['[data-tour="save-bar"]', '[data-tour="save-btn"]'],
    preferredSide: "bottom",
    padding: 6,
    radius: 16,
    builderTab: "content",
  },
];
