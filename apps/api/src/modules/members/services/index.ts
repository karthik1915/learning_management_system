import { AppTx } from "@/db/app-client"

import { InvitesService } from "./invite"
import { InvitesRepository } from "../invite.repository"


export function membersService(tx: AppTx) {
  const invitesRepo = new InvitesRepository(tx)

  return {
    invites: new InvitesService(invitesRepo)
  }
}
