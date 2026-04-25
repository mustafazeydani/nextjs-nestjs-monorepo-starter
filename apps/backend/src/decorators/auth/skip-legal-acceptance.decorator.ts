import { SetMetadata } from "@nestjs/common";
import { SKIP_LEGAL_ACCEPTANCE } from "@/constants/auth.constants";

export const SkipLegalAcceptance = () =>
  SetMetadata(SKIP_LEGAL_ACCEPTANCE, true);
