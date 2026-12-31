export type Testimonial = {
  quote: string;
  firstName: string;
  town?: string;
  projectType?: string;
  photo?: string;
  rating?: number;
  /** Only approved entries appear on the Testimonials page. */
  approved: boolean;
};

/**
 * Approved customer testimonials. Leave this list empty until Jayce adds real,
 * approved entries. Do not invent quotes, and do not copy review-form emails
 * onto this page automatically.
 *
 * To publish a testimonial:
 * 1. Confirm the customer agreed to share the comment.
 * 2. Add one object with quote, firstName, town, and approved: true.
 * 3. Optional: projectType and a photo path such as "/projects/example.jpg".
 * 4. Rebuild and deploy.
 *
 * Example:
 * {
 *   quote: "Approved comment text.",
 *   firstName: "Alex",
 *   town: "Bellville",
 *   projectType: "Shop",
 *   photo: "/projects/metal-building-shop.jpg",
 *   approved: true,
 * }
 */
export const testimonials: Testimonial[] = [
  {
    quote:
      "TX Ropers Construction did what they said they would do ... fair price, on time, high quality and ... finished on time. TX Ropers Construction is our go to contractor at the ranch. We encourage everyone in Washington, Grimes and Austin Counties to use Jayce and his team!",
    firstName: "Richard & Beth",
    projectType: "Rockin RB Ranch equipment shed",
    rating: 5,
    approved: true,
  },
];

export function approvedTestimonials(): Testimonial[] {
  return testimonials.filter((item) => item.approved && item.quote.trim() && item.firstName.trim());
}
