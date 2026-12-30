import { company } from "../data/content";
import { deliverForm, spamGuard, type FormResult } from "./formDelivery";

export const GOOGLE_REVIEW_URL = "https://g.page/r/CX8pa2qrRDyoEAI/review";

export const ratingQuestions = [
  { key: "overall", label: "Overall satisfaction" },
  { key: "quality", label: "Quality of the work" },
  { key: "schedule", label: "Schedule / on-time performance" },
  { key: "communication", label: "Communication and responsiveness" },
  { key: "recommend", label: "Would you recommend us?" },
] as const;

export type RatingKey = (typeof ratingQuestions)[number]["key"];

export type ReviewPayload = {
  name: string;
  email: string;
  project: string;
  ratings: Record<RatingKey, string>;
  best: string;
  improve: string;
  comments: string;
  shareConsent: boolean;
  honey: string;
  startedAt: number;
};

function ratingText(key: RatingKey, value: string): string {
  if (!value) return "Not answered";
  if (key === "recommend") {
    return `${value} of 5 (1 = Never, 5 = Any time I can)`;
  }
  return `${value} of 5 (1 = Very poor, 3 = Average, 5 = Excellent)`;
}

export async function sendReview(payload: ReviewPayload): Promise<FormResult> {
  const failMessage = `The review could not be sent. Call ${company.phone} or email ${company.email}.`;
  const blocked = spamGuard(payload.honey, payload.startedAt, failMessage);
  if (blocked) return blocked;

  return deliverForm(
    {
      "Your name": payload.name,
      "Email for follow-up": payload.email || "Not provided",
      "Project name / location": payload.project || "Not provided",
      "Overall satisfaction": ratingText("overall", payload.ratings.overall),
      "Quality of the work": ratingText("quality", payload.ratings.quality),
      "Schedule / on-time performance": ratingText("schedule", payload.ratings.schedule),
      "Communication and responsiveness": ratingText(
        "communication",
        payload.ratings.communication,
      ),
      "Would you recommend us?": ratingText("recommend", payload.ratings.recommend),
      "What did we do best?": payload.best || "Not provided",
      "What should we improve?": payload.improve || "Not provided",
      "Any other comments?": payload.comments || "Not provided",
      "Share comments on website and social media": payload.shareConsent
        ? "YES — customer checked the consent box"
        : "NO — customer left the consent box unchecked. Do not publish these comments.",
      _subject: `New customer review from ${payload.name}`,
      _honey: payload.honey,
      _replyto: payload.email || company.email,
    },
    failMessage,
  );
}
