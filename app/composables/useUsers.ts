import type { ApiResponse } from "../types/api";

import type {
  CurrentUser,
  PublicUser,
  UpdateProfileInput,
  ChangeEmailInput,
  ChangePasswordInput,
} from "../types/user";

export function useUsers() {
  const api = useApi();
  const authenticatedApi = useAuthenticatedApi();

  async function getPublicUser(
    id: string,
    signal?: AbortSignal,
  ): Promise<PublicUser> {
    const response = await api.request<ApiResponse<PublicUser>>(
      `/users/${encodeURIComponent(id)}`,
      {
        signal,
      },
    );

    return response.data;
  }

  async function updateProfile(
    input: UpdateProfileInput,
  ): Promise<CurrentUser> {
    const response = await authenticatedApi.request<ApiResponse<CurrentUser>>(
      "/users/me",
      {
        method: "PATCH",
        body: { ...input },
      },
    );

    return response.data;
  }

  async function changeEmail(input: ChangeEmailInput): Promise<CurrentUser> {
    const response = await authenticatedApi.request<ApiResponse<CurrentUser>>(
      "/users/me/email",
      {
        method: "PATCH",
        body: { ...input },
      },
    );

    return response.data;
  }

  async function changePassword(input: ChangePasswordInput): Promise<void> {
    await authenticatedApi.request<undefined>("/users/me/password", {
      method: "PATCH",
      body: { ...input },
    });
  }

  return {
    getPublicUser,
    updateProfile,
    changeEmail,
    changePassword,
  };
}
