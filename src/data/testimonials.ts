export type Testimonial = {
  quote: string;
  firstName: string;
  town?: string;
  projectType?: string;
  photo?: string;
  photoAlt?: string;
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
 * 3. Optional: projectType, a photo path such as "/testimonials/example.jpg",
 *    and photoAlt describing that photo.
 * 4. Rebuild and deploy.
 *
 * Example:
 * {
 *   quote: "Approved comment text.",
 *   firstName: "Alex",
 *   town: "Bellville",
 *   projectType: "Shop",
 *   photo: "/testimonials/example.jpg",
 *   photoAlt: "Finished shop built by TX Ropers Construction",
 *   approved: true,
 * }
 */
export const testimonials: Testimonial[] = [
  {
    quote:
      "TX Ropers Construction did what they said they would do ... fair price, on time, high quality and ... finished on time. TX Ropers Construction is our go to contractor at the ranch. We encourage everyone in Washington, Grimes and Austin Counties to use Jayce and his team!",
    firstName: "Richard & Beth",
    projectType: "Rockin RB Ranch equipment shed",
    photo: "/testimonials/rockin-rb-equipment-shed.jpg",
    photoAlt: "Rockin RB Ranch equipment shed built by TX Ropers Construction",
    rating: 5,
    approved: true,
  },
];

export function approvedTestimonials(): Testimonial[] {
  return testimonials.filter((item) => item.approved && item.quote.trim() && item.firstName.trim());
}
