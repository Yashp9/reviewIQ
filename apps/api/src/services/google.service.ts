import { OAuth2Client } from "google-auth-library";

const oauth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export async function fetchGMBReviews(accessToken: string, refreshToken: string, locationId: string) {
  oauth2Client.setCredentials({ access_token: accessToken, refresh_token: refreshToken });

  const url = `https://mybusiness.googleapis.com/v4/${locationId}/reviews`;
  const res = await oauth2Client.request<{ reviews: any[] }>({ url });
  return res.data.reviews ?? [];
}

export async function postGMBReply(
  accessToken: string,
  refreshToken: string,
  locationId: string,
  reviewId: string,
  replyText: string
) {
  oauth2Client.setCredentials({ access_token: accessToken, refresh_token: refreshToken });

  const url = `https://mybusiness.googleapis.com/v4/${locationId}/reviews/${reviewId}/reply`;
  await oauth2Client.request({
    url,
    method: "PUT",
    data: { comment: replyText },
  });
}
