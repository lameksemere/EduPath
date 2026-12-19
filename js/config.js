/* EduPath – site settings. Edit this file to change contact details, social links and behaviour. */
window.EDUPATH_CONFIG = {
  siteName: "EduPath",
  tagline: "Scholarships & learning hub",
  creator: "Lamek Semere",            // shown in the About page / footer. Change or clear it.
  year: 2026,
  location: "Majengo, Mombasa, Kenya",

  /* Contact – replace with real details before publishing. Empty values are hidden / fall back to the contact form. */
  contact: {
    email: "",                         // e.g. "hello@edupath.example"
    whatsapp: "",                      // international format without +, e.g. "254700000000"
    phone: ""
  },
  social: {
    facebook: "https://www.facebook.com/",     // replace with your page URL
    instagram: "https://www.instagram.com/"    // replace with your page URL
  },

  /* Local storage settings */
  storagePrefix: "edupath.v1.",
  seedVersion: 1,

  /* When true the login page shows the demo accounts (turn OFF before a real launch). */
  demoMode: true,

  /* Reminder defaults */
  defaultReminderDays: 7,
  closingSoonDays: 14
};
