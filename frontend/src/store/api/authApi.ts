import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { backendUrl } from "../../config/api";

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: backendUrl,
    credentials: "include",
  }),
  tagTypes: ["User"],
  endpoints: (builder) => ({
    // Auth endpoints
    signup: builder.mutation({
      query: (body) => ({
        url: "/api/auth/signup",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User"],
    }),
    login: builder.mutation({
      query: (body) => ({
        url: "/api/auth/login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User"],
    }),
    googleAuth: builder.mutation({
      query: (credential) => ({
        url: "/api/auth/google",
        method: "POST",
        body: { credential },
      }),
      invalidatesTags: ["User"],
    }),
    logout: builder.mutation({
      query: () => ({
        url: "/api/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["User"],
    }),
    logoutAll: builder.mutation({
      query: () => ({
        url: "/api/auth/logout-all",
        method: "POST",
      }),
      invalidatesTags: ["User"],
    }),
    isAuth: builder.query({
      query: () => "/api/auth/is-auth",
    }),
    sendVerifyOtp: builder.mutation({
      query: () => ({
        url: "/api/auth/send-verify-otp",
        method: "POST",
      }),
    }),
    verifyAccount: builder.mutation({
      query: (otp) => ({
        url: "/api/auth/verify-account",
        method: "POST",
        body: { otp },
      }),
      invalidatesTags: ["User"],
    }),
    sendResetOtp: builder.mutation({
      query: (email) => ({
        url: "/api/auth/send-resetPassword-otp",
        method: "POST",
        body: { email },
      }),
    }),
    resetPassword: builder.mutation({
      query: (payload) => ({
        url: "/api/auth/reset-password",
        method: "POST",
        body: payload,
      }),
    }),

    // User endpoints
    getUserData: builder.query({
      query: () => "/api/user/data",
      providesTags: ["User"],
    }),
    editProfile: builder.mutation({
      query: (body) => ({
        url: "/api/user/edit",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["User"],
    }),
    deleteAccount: builder.mutation({
      query: (password) => ({
        url: "/api/user/delete",
        method: "DELETE",
        body: { password },
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useSignupMutation,
  useLoginMutation,
  useGoogleAuthMutation,
  useLogoutMutation,
  useLogoutAllMutation,
  useLazyIsAuthQuery,
  useSendVerifyOtpMutation,
  useVerifyAccountMutation,
  useSendResetOtpMutation,
  useResetPasswordMutation,
  useLazyGetUserDataQuery,
  useEditProfileMutation,
  useDeleteAccountMutation,
} = authApi;
