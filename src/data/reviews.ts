export type Review = {
  quote: string;
  name: string;
  source?: string;
};

/**
 * Public reviews. Leave `items` empty until real customer reviews are supplied.
 * Do not invent testimonials. The homepage section stays hidden while this is empty.
 *
 * Review-form answers are emailed to the office and are never published automatically.
 * To add an approved review:
 * 1. Confirm the customer checked the consent box in the email.
 * 2. Add one object to `items` with the customer's name and the approved quote.
 * 3. Rebuild and deploy.
 *
 * Example:
 * items: [{ name: "Customer name", quote: "Approved comment text.", source: "Customer review" }]
 *
 * A Google listing exists for TX Ropers Construction, LLC at 3016 Newsom Rd,
 * Bellville, TX 77418. Customers can also leave a Google review at
 * https://g.page/r/CX8pa2qrRDyoEAI/review
 */
export const reviewsConfig = {
  items: [] as Review[],
  googleReviewsUrl: "https://g.page/r/CX8pa2qrRDyoEAI/review",
};
