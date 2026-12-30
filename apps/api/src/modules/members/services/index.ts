import { AppTx } from "@/db/app-client";

import { InvitesService } from "./invite";
import { OnboardService } from "./onboard";

import { InvitesRepository } from "../invite.repository";
import { OnboardRepository } from "../onboard.repository";

export function membersService(tx: AppTx) {
  const invitesRepo = new InvitesRepository(tx);
  const onboardRepo = new OnboardRepository(tx);

  return {
    invites: new InvitesService(invitesRepo),
    onboard: new OnboardService(onboardRepo),
  };
}
