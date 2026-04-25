export * from "./cache";
export * from "./web_paths";

export const LIMIT = {
  TEN: 10,
  THIRTY: 30,
  FIFTY: 50,
} as const;

export const CONSTANTS = {
  COOKIE_PREFIX: "IU9oaqCK3kACDEYXB1tUV3sL",
  ORDER: {
    ASC: "asc",
    DESC: "desc",
  } as const,
  DEFAULT_CURRENT_PAGE: 1,
  DEFAULT_PAGE_LIMIT: LIMIT.TEN,
  DEFAULT_LOCALE: "en",
};
