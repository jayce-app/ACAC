export type Review = {
  quote: string;
  name: string;
  source?: string;
};

/**
 * Public reviews. Leave `items` empty until real customer reviews are supplied.
 * Do not invent testimonials. The homepage section stays hidden while this is empty.
 *
 * A Google listing exists for TX Ropers Construction, LLC at 3016 Newsom Rd,
 * Bellville, TX 77418. The Maps search URL below points at that listing.
 */
export const reviewsConfig = {
  items: [] as Review[],
  googleReviewsUrl:
    "https://www.google.com/maps/search/?api=1&query=TX+Ropers+Construction%2C+LLC%2C+3016+Newsom+Rd%2C+Bellville%2C+TX+77418",
};
