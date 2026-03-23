import sgMail from "@sendgrid/mail";
import type { BusinessProfile, Review } from "@reviewiq/db";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function sendLowStarAlert(
  profile: BusinessProfile,
  review: Review,
  suggestedReply: string
) {
  const ownerEmail = "owner@example.com"; // TODO: join with users table

  await sgMail.send({
    to: ownerEmail,
    from: process.env.SENDGRID_FROM_EMAIL!,
    subject: `${review.starRating}★ Review Alert — ${profile.businessName}`,
    html: `
      <h2>New ${review.starRating}-star review on Google</h2>
      <p><strong>Reviewer:</strong> ${review.reviewerName}</p>
      <blockquote>${review.reviewText}</blockquote>
      <h3>Suggested AI Reply:</h3>
      <p>${suggestedReply}</p>
      <a href="${process.env.WEB_URL}/reviews">View & Post Reply</a>
    `,
  });
}

export async function sendWeeklyReport(
  ownerEmail: string,
  businessName: string,
  reportHtml: string
) {
  await sgMail.send({
    to: ownerEmail,
    from: process.env.SENDGRID_FROM_EMAIL!,
    subject: `Your Weekly Review Report — ${businessName}`,
    html: reportHtml,
  });
}
