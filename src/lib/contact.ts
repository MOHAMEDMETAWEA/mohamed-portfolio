// Mohamed's contact details, in one place.
//
// The same number is used three ways and they are not interchangeable: wa.me rejects the leading "+",
// a tel: link needs it, and the page shows the number with spaces. One string sliced three ways is how
// a tel: link ends up broken while the displayed text still looks right, so the parts live here and
// every form is built from them.

export const CONTACT_EMAIL = "mohamedmostafametawea@gmail.com";

const COUNTRY = "20";
const NATIONAL = "1055485561";

export const CONTACT_PHONE = {
  /** +201055485561 - tel: links, JSON-LD, anything a device dials. */
  e164: "+" + COUNTRY + NATIONAL,
  /** 201055485561 - wa.me and the other links that reject a leading "+". */
  wa: COUNTRY + NATIONAL,
  /** +20 105 548 5561 - what a visitor reads. */
  display: COUNTRY ? "+" + COUNTRY + " 105 548 5561" : "",
} as const;

/** The link a device dials. */
export const TEL_HREF = "tel:" + CONTACT_PHONE.e164;

/** The link that opens a mail app. */
export const MAILTO_HREF = "mailto:" + CONTACT_EMAIL;

/**
 * A WhatsApp click-to-chat link with the message already in it. The apostrophe is sent as %27, which is
 * what the page's own anchors have always done - an apostrophe left raw truncates the message on some
 * Android keyboards.
 */
export const whatsappUrl = (text: string) =>
  "https://wa.me/" + CONTACT_PHONE.wa + "?text=" + encodeURIComponent(text).replace(/'/g, "%27");
