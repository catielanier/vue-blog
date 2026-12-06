import { isAuthenticationFailure } from "../utils/api-error";

export function useAuthenticatedApi() {
  const api = useApi();
  const auth = useAuth();

  type RequestOptions = NonNullable<Parameters<typeof api.request>[1]>;

  type AuthenticatedOptions = Omit<RequestOptions, "accessToken">;

  async function request<T>(
    path: string,
    options: AuthenticatedOptions = {},
  ): Promise<T> {
    const accessToken = await auth.getAccessToken();

    try {
      return await api.request<T>(path, {
        ...options,
        accessToken,
      });
    } catch (error) {
      if (!isAuthenticationFailure(error)) {
        throw error;
      }
    }

    const currentToken = auth.getCurrentToken();

    const refreshedToken =
      currentToken && currentToken !== accessToken
        ? currentToken
        : await auth.getAccessToken(true);

    try {
      return await api.request<T>(path, {
        ...options,
        accessToken: refreshedToken,
      });
    } catch (error) {
      if (
        isAuthenticationFailure(error) &&
        auth.getCurrentToken() === refreshedToken
      ) {
        auth.clearSession();
      }

      throw error;
    }
  }

  return { request };
}
