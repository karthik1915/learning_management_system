import { createHash } from "node:crypto";
import type { OnboardRepository } from "../onboard.repository";

import { auth } from "@/lib/auth";


interface OnboardInput {
  token: string;
  password: string;
}

export class OnboardService {
  constructor(
    private readonly repo: OnboardRepository,
  ) {}

  async onboard(input: OnboardInput) {
    // const tokenHash = createHash("sha256")
    //   .update(input.token)
    //   .digest("hex");

    const tokenHash = input.token;
    const invitation = await this.repo.findPendingByTokenHash(tokenHash);

    if (!invitation) {
      throw new Error("Invalid or expired invitation");
    }

    const { headers, response } = await auth.api.signUpEmail({
      returnHeaders: true,
      body: {
        email: invitation.email,
        name: invitation.email.split("@")[0],
        password: input.password,
      },
    });

    const { user } = response;

    await this.repo.createNewTenantMember(user, invitation);

    const accepted = await this.repo.markAccepted(invitation.id);

    if (!accepted) {
      throw new Error("Invitation could not be accepted");
    }

    return {
      headers,
      user: {
        userId: user.id,
        email: user.email,
      },
    };
  }

}
