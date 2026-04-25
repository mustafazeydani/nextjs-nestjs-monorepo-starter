export const WEB_PATHS = {
  login: {
    getHref: () => "/login",
  },
  forgotPassword: {
    getHref: () => "/forgot-password",
  },
};

export type WebPaths = ReturnType<
  (typeof WEB_PATHS)[keyof typeof WEB_PATHS]["getHref"]
>;
