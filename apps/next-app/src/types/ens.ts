import type { GetEnsNameReturnType } from "viem";
import type { GetEnsAvatarReturnType } from "viem/ens";

export interface EnsData {
  ensName: GetEnsNameReturnType;
  ensAvatar: GetEnsAvatarReturnType;
}
