export type AuthConfig = {
  authSecret: string;
  authUrl?: string;
  basicAuth: {
    username: string;
    password: string;
  };
};
