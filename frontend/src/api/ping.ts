import axios from "axios";

export const subscribeToPush = (
  backendUrl: string,
  subscription: PushSubscriptionJSON
) =>
  axios.post(
    `${backendUrl}/api/ping/subscribe`,
    { subscription },
    { withCredentials: true }
  );

export const sendPingMessage = (
  backendUrl: string,
  payload: { recipientEmail: string; recipientName?: string; message: string }
) =>
  axios.post(`${backendUrl}/api/ping/send`, payload, {
    withCredentials: true,
  });

export const fetchGoogleContacts = (backendUrl: string, accessToken: string) =>
  axios.post(
    `${backendUrl}/api/ping/contacts`,
    { accessToken },
    { withCredentials: true }
  );
