"use server";
import { EndPoints } from "@/api/api-config";
import { ApiServiceServer, ApiUploadServer } from "@/api/api-helper";
import {
  ACCESS_COOKIE,
  clearSessionCookies,
  setSessionCookies,
} from "@/api/services/auth/session-cookies";
import { Route } from "@/constants/web-routes";
import type {
  ChangePasswordBody,
  Me,
  Message,
  MfaBackupCodes,
  MfaEnrolment,
  OnboardingBody,
  ProfileBody,
  ResetPasswordBody,
  ResetPreview,
  SignedIn,
  SignInBody,
  SignUpBody,
  User,
} from "@/types/auth/models";
import { handleSSRActionError } from "@/utils/server-side-error-handler";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const handleSignUp = async (body: SignUpBody) => {
  try {
    const data = await ApiServiceServer<Message>({
      url: EndPoints.auth.sign_up,
      method: "POST",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleVerifyEmail = async (token: string) => {
  try {
    const data = await ApiServiceServer<Message>({
      url: EndPoints.auth.verify_email,
      method: "POST",
      data: { token },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleResendVerification = async (email: string) => {
  try {
    const data = await ApiServiceServer<Message>({
      url: EndPoints.auth.resend_verification,
      method: "POST",
      data: { email },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleForgotPassword = async (email: string) => {
  try {
    const data = await ApiServiceServer<Message>({
      url: EndPoints.auth.forgot_password,
      method: "POST",
      data: { email },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleGetResetPreview = async (token: string) => {
  try {
    const data = await ApiServiceServer<ResetPreview>({
      url: EndPoints.auth.reset_password,
      method: "GET",
      params: { token },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleResetPassword = async (body: ResetPasswordBody) => {
  try {
    const data = await ApiServiceServer<Message>({
      url: EndPoints.auth.reset_password,
      method: "POST",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleSignIn = async (body: SignInBody) => {
  try {
    const signedIn = await ApiServiceServer<SignedIn>({
      url: EndPoints.auth.sign_in,
      method: "POST",
      data: body,
    });
    setSessionCookies(await cookies(), signedIn);
    return { data: signedIn.user, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleGoogleSignIn = async (accessToken: string) => {
  try {
    const signedIn = await ApiServiceServer<SignedIn>({
      url: EndPoints.auth.google,
      method: "POST",
      data: { access_token: accessToken },
    });
    setSessionCookies(await cookies(), signedIn);
    return {
      data: { user: signedIn.user },
      error: null,
    };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleCompleteOnboarding = async (body: OnboardingBody) => {
  try {
    const data = await ApiServiceServer<User>({
      url: EndPoints.auth.onboarding,
      method: "POST",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, { redirectOnUnauth: true });
  }
};

export const handleGetMe = async () => {
  try {
    const data = await ApiServiceServer<Me>({
      url: EndPoints.auth.me,
      method: "GET",
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, { redirectOnUnauth: true });
  }
};

export const handleUpdateProfile = async (body: ProfileBody) => {
  try {
    const data = await ApiServiceServer<Me>({
      url: EndPoints.auth.profile,
      method: "PATCH",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, { redirectOnUnauth: true });
  }
};

export const handleSetProfilePicture = async (formData: FormData) => {
  try {
    const data = await ApiUploadServer<Me>({
      url: EndPoints.auth.profile_picture,
      formData,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, { redirectOnUnauth: true });
  }
};

export const handleRemoveProfilePicture = async () => {
  try {
    const data = await ApiServiceServer<Me>({
      url: EndPoints.auth.profile_picture,
      method: "DELETE",
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, { redirectOnUnauth: true });
  }
};

export const handleChangePassword = async (body: ChangePasswordBody) => {
  try {
    const data = await ApiServiceServer<Message>({
      url: EndPoints.auth.change_password,
      method: "POST",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, { redirectOnUnauth: true });
  }
};

export const handleGetViewer = async () => {
  await connection();
  if (!(await cookies()).has(ACCESS_COOKIE)) return null;
  try {
    return await ApiServiceServer<Me>({
      url: EndPoints.auth.me,
      method: "GET",
    });
  } catch {
    return null;
  }
};

export const handleEnrolMfa = async () => {
  try {
    const data = await ApiServiceServer<MfaEnrolment>({
      url: EndPoints.auth.mfa_enrol,
      method: "POST",
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleConfirmMfa = async (code: string) => {
  try {
    const data = await ApiServiceServer<MfaBackupCodes>({
      url: EndPoints.auth.mfa_confirm,
      method: "POST",
      data: { code },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleVerifyMfa = async (code: string) => {
  try {
    const data = await ApiServiceServer<Message>({
      url: EndPoints.auth.mfa_verify,
      method: "POST",
      data: { code },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleSignOut = async () => {
  try {
    await ApiServiceServer<null>({
      url: EndPoints.auth.sign_out,
      method: "POST",
    });
  } catch {
    // The session is cleared locally whether or not the API call succeeded.
  }
  clearSessionCookies(await cookies());
  redirect(Route.auth.sign_in);
};
