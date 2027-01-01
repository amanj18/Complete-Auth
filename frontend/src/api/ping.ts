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

export const getPingHistory = (backendUrl: string) =>
  axios.get(`${backendUrl}/api/ping/history`, { withCredentials: true });

export const clearPingHistory = (backendUrl: string) =>
  axios.delete(`${backendUrl}/api/ping/history`, { withCredentials: true });
