export const QUEUE_NAMES = {
  EMAIL: "email",
  NOTIFICATIONS: "notifications",
  FILE: "file",
} as const;

export const ALL_JOBS = {
  EMAIL: {
    RESET_PASSWORD: "reset-password",
  },

  FILE: {
    PROCESS_IMAGE: "process-image",
    CLEANUP_UPLOAD: "cleanup-upload",
    CLEANUP_TEMP_FILES: "cleanup-temp-files",
  },
} as const;
