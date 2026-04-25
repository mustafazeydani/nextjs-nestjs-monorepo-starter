import type { Job, JobsOptions, Queue } from "bullmq";
import { ALL_JOBS, type QUEUE_NAMES } from "./index";

const EmailJob = ALL_JOBS.EMAIL;

export interface ResetPasswordJob {
  name: typeof EmailJob.RESET_PASSWORD;
  data: {
    userId: string;
    url: string;
  };
}

type JobDataMap = {
  [EmailJob.RESET_PASSWORD]: ResetPasswordJob["data"];
};

type QueueJob<
  JobMap extends Record<string, unknown>,
  Name extends keyof JobMap & string,
> = {
  name: Name;
  data: JobMap[Name];
};

type TypedQueue<JobMap extends Record<string, unknown>> = Omit<
  Queue<QueueJob<JobMap, keyof JobMap & string>>,
  "add"
> & {
  add<Name extends keyof JobMap & string>(
    name: Name,
    data: JobMap[Name],
    opts?: JobsOptions,
  ): Promise<Job<JobMap[Name], unknown, Name>>;
};

export type EmailQueue = TypedQueue<JobDataMap>;

export type EmailJob = Job<
  ResetPasswordJob["data"],
  unknown,
  typeof EmailJob.RESET_PASSWORD
>;

/* ============================================================
 FILE QUEUE TYPES
============================================================ */

const FileJob = ALL_JOBS.FILE;

type UploadType = string;

/* -----------------------------
   Job Payload Definitions
------------------------------ */

export interface ProcessImageJob {
  name: typeof FileJob.PROCESS_IMAGE;
  data: {
    userId: string;
    tempKey: string;
    uploadId: string;
    type: UploadType;
  };
}

export interface CleanupUploadJob {
  name: typeof FileJob.CLEANUP_UPLOAD;
  data: {
    uploadId: string;
    type: UploadType;
  };
}

export interface CleanupTempFilesJob {
  name: typeof FileJob.CLEANUP_TEMP_FILES;
  data: {
    olderThanHours: number;
  };
}

/* -----------------------------
   Job Data Map
------------------------------ */

type FileJobDataMap = {
  [FileJob.PROCESS_IMAGE]: ProcessImageJob["data"];
  [FileJob.CLEANUP_UPLOAD]: CleanupUploadJob["data"];
  [FileJob.CLEANUP_TEMP_FILES]: CleanupTempFilesJob["data"];
};

/* -----------------------------
   Strongly Typed Queue
------------------------------ */

export type FileQueue = TypedQueue<FileJobDataMap>;

/* -----------------------------
   Worker Job Union Type
------------------------------ */

export type FileJob =
  | Job<ProcessImageJob["data"], unknown, typeof FileJob.PROCESS_IMAGE>
  | Job<CleanupUploadJob["data"], unknown, typeof FileJob.CLEANUP_UPLOAD>
  | Job<
      CleanupTempFilesJob["data"],
      unknown,
      typeof FileJob.CLEANUP_TEMP_FILES
    >;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
