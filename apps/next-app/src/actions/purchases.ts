// Actions
import { extractAndStoreLzPurchaseTokenId } from "@/actions/logs";
import { checkUsdcAllowance } from "./usdc";
import { setupRelease } from "./releases";
import { setupTrack } from "./tracks";

// Utils
import {
  flattenPlayableRelease,
  getReleasePurchaseDetails,
} from "@/utils/selectors/release";
import { CatalogRelease } from "@catalogworks/cdk-viem/catalogrelease";
import { CatalogCosigns } from "@catalogworks/cdk-viem/catalogcosigns";
import { getTrackSignatureByTrackId } from "@/utils/signatures/signatures";
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { flattenPlayableTrack } from "@/utils/selectors/track";
import { setContext, captureException } from "@sentry/nextjs";
import { getCRContractByUserId } from "@/utils/contracts";
import { isJobCompleted, streamJobProgress } from "@/utils/streamJobProgress";
import { fetchJobData } from "@/utils/fetchJobData";
import { getChainIdForEnv } from "@/utils/chains";
import { logPurchase } from "./logPurchase";
import { waitUntilPageIsActive } from "@/utils/pageVisibility";

// Constants
import { COSIGN_COST_ETH, USER_REJECTED_TX_CODES } from "@/constants/misc";
const chainId = getChainIdForEnv();

// Types
import {
  parseEther,
  zeroAddress,
  type Address,
  type Hash,
  type Hex,
  type PublicClient,
  type TestClient,
  type TransactionExecutionError,
  type WalletClient,
} from "viem";
import type {
  PlayableRelease,
  PlayableLegacyTrackHasura,
  PlayableTrackHasura,
  BuyableRelease,
} from "@/types/selectors";

const purchaseCosignWithUsdc = async (
  track: PlayableLegacyTrackHasura,
  walletClient: WalletClient,
  publicClient: PublicClient,
) => {
  const { tokenContract, tokenId } = flattenPlayableTrack(track);

  // added for type safety, but this shouldn't happen since all legacy tracks *should* have non-null values for both fields
  if (!tokenId || !tokenContract)
    throw new Error("tokenId or tokenContract not found");

  try {
    const cosignPurchase = await handleCosignPurchase({
      numCosigns: 1,
      walletClient,
      chainId,
      tokenId, // 1/1 tokenId
      tokenContract, // 1/1 contract address
    });
    const { transaction } = cosignPurchase;
    // workaround to handle mobile rainbow wallet tx rejection
    if (transaction === ("null" as Hex)) {
      throw new Error("User rejected the request", {
        cause: { code: USER_REJECTED_TX_CODES[0] },
      }) as TransactionExecutionError;
    }
    await publicClient.waitForTransactionReceipt({ hash: transaction });
    return transaction;
  } catch (error) {
    console.error("Error purchasing cosign", { error });
    setContext("track", { track });
    captureException(error);
    throw error;
  }
};

const sanitizeReferrerId = (
  referrerId: Address | undefined,
  creatorId: Address,
  buyerId: Address,
) => {
  const normalizedReferrer = referrerId?.toLowerCase();
  // Filter out referrer if it matches the creator or the buyer
  if (
    normalizedReferrer === creatorId.toLowerCase() ||
    normalizedReferrer === buyerId.toLowerCase()
  ) {
    return undefined;
  }
  return referrerId;
};

// Purchases a track or cosign for a given USDC amount (lazily if the CRC token isn't setup yet)
export const purchaseTrackWithUsdc = async ({
  walletClient,
  publicClient,
  track,
  isEmbeddedWallet,
  referrerId: inputReferrerId,
  buyer,
  cost,
  jwt,
}: {
  walletClient: WalletClient;
  publicClient: PublicClient;
  track: PlayableTrackHasura;
  isEmbeddedWallet: boolean;
  buyer: Address;
  cost: number;
  jwt: string;
  referrerId?: Address;
}) => {
  const { creator, tokenId, isCrTrack, cosignsEnabled } =
    flattenPlayableTrack(track);

  const tokenContract = await getCRContractByUserId(creator.id, chainId);

  // guard against accidentally sending referrerId equal to creatorId or buyer
  const referrerId = sanitizeReferrerId(inputReferrerId, creator.id, buyer);

  // If it's a legacy track with cosigns enabled, cosign it
  if (!isCrTrack && cosignsEnabled) {
    // wait until page is active before proceeding, to avoid wallet timeout errors
    if (!isEmbeddedWallet) await waitUntilPageIsActive();
    const txHash = await purchaseCosignWithUsdc(
      track as PlayableLegacyTrackHasura,
      walletClient,
      publicClient,
    );
    return txHash;
  }

  // If the creator contract is not deployed, revert
  if (!tokenContract) {
    throw new Error("tokenContract not found");
  }

  // setup cr track in case there's pending edits that need to be relayed
  const jobId = await setupTrack(track.id, jwt);
  if (!(await isJobCompleted(jobId, "SetupCRTrack"))) {
    await new Promise((resolve) =>
      streamJobProgress(jobId, "SetupCRTrack")
        .onComplete(() => resolve(true))
        .onError((e) => {
          throw new Error(e);
        })
        .start(),
    );
  }

  const formattedCost = numberToUSDCAmount(cost);

  // wait until page is active before proceeding, to avoid wallet timeout errors
  if (!isEmbeddedWallet) await waitUntilPageIsActive();

  // Approves USDC for the USDCFixedPricedController if allowance < cost
  await checkUsdcAllowance(walletClient, publicClient, buyer, formattedCost);

  const crc = new CatalogRelease(walletClient, chainId, tokenContract);
  let txHash: Hash | undefined;

  if (tokenId) {
    // the token is already set up on-chain, so we can just purchase it out-right
    const { transaction } = await crc.purchaseTokenWithValue(
      buyer,
      BigInt(tokenId),
      BigInt(1),
      formattedCost,
      referrerId,
    );
    txHash = transaction;
  } else {
    // the token is not yet setup onchain, so buyer must lazily purchase it to setup and purchase
    const trackSignature = await getTrackSignatureByTrackId(track.id);
    if (!trackSignature) throw new Error("Track signature not found");
    const { signature, signed_token_data } = trackSignature;
    const { transaction } = await crc.lazyPurchaseTokenWithValue(
      signed_token_data,
      signature as `0x${string}`,
      buyer,
      BigInt(1), // # of tokens to purchase
      formattedCost,
      referrerId,
    );
    txHash = transaction;
  }

  const txResult = await publicClient.waitForTransactionReceipt({
    hash: txHash,
  });

  logPurchase({
    track_id: track.id,
    release_id: null,
    purchase_price: cost,
    listed_price: track.price || null,
    purchase_method: "USDC",
    buyer_id: buyer,
    creator_id: track.artist.id as Address,
    transaction_hash: txHash,
    jwt,
  });

  if (!tokenId) {
    // extract the tokenId for lazyPurchaseTokenWithValue, which sets up a new token
    await extractAndStoreLzPurchaseTokenId(
      txResult.transactionHash,
      track.id,
      tokenContract,
    );
  }

  return txHash;
};

// Purchases a release with > 1 track for a given USDC amount ("lazily" if needed)
export const purchaseReleaseWithUsdc = async ({
  walletClient,
  isEmbeddedWallet,
  publicClient,
  release,
  buyer,
  referrerId: inputReferrerId,
  cost,
  jwt,
}: {
  walletClient: WalletClient;
  publicClient: PublicClient;
  release: PlayableRelease & BuyableRelease;
  isEmbeddedWallet: boolean;
  buyer: Address;
  referrerId?: Address;
  cost: number;
  jwt: string;
}) => {
  const { albumId: currentAlbumId, hasPendingEdits } =
    getReleasePurchaseDetails(release);
  const { creator } = flattenPlayableRelease(release);

  // ? can we remove this fetch call and use initial query data?
  const contractAddress = await getCRContractByUserId(creator.id, chainId);

  // guard against accidentally sending referrerId equal to creatorId or buyer
  const referrerId = sanitizeReferrerId(inputReferrerId, creator.id, buyer);

  // If the creator contract is not deployed, revert
  if (!contractAddress) {
    throw new Error("tokenContract not found");
  }

  const formattedCost = numberToUSDCAmount(cost);

  // Approves USDC for the USDCFixedPricedController if allowance < cost
  await checkUsdcAllowance(walletClient, publicClient, buyer, formattedCost);

  const crc = new CatalogRelease(walletClient, chainId, contractAddress);

  let albumId = currentAlbumId;

  if ((!albumId || (albumId && hasPendingEdits)) && release) {
    // if release is configured but has pending onchain edits, update the config before purchasing
    // if the release isn't configured, setup the tokens/album via our relayer before purchasing
    const jobId = await setupRelease(release.id, jwt); // setupRelease() will update the config if it's already onchain

    albumId = await new Promise((resolve) => {
      streamJobProgress(jobId, "SetupCRAlbum")
        .onError(() => {
          throw new Error("Failed to setup album");
        })
        .onComplete(async () => {
          const res = await fetchJobData<{ albumId: string }>(
            jobId,
            "SetupCRAlbum",
            jwt,
          );
          // TODO — handle fetchJobData error
          resolve(res.albumId);
        })
        .start();
    });
  }

  // safety check if release setup job fails silently
  if (!albumId) {
    setContext("albumId", { albumId });
    throw new Error("We're having trouble purchasing this release");
  }

  // for injected wallets: wait until page is active before proceeding, to avoid wallet timeout errors
  if (!isEmbeddedWallet) await waitUntilPageIsActive();

  const { transaction } = await crc.purchaseAlbumWithValue(
    buyer,
    BigInt(albumId),
    formattedCost,
    referrerId,
  );

  await publicClient.waitForTransactionReceipt({ hash: transaction });

  logPurchase({
    track_id: null,
    release_id: release.id,
    purchase_price: cost,
    listed_price: release.price || null,
    purchase_method: "USDC",
    buyer_id: buyer,
    creator_id: release.creator.id as Address,
    jwt,
    transaction_hash: transaction,
  });

  return transaction;
};

const handleCosignPurchase = async ({
  tokenContract, // 1/1 contract address
  tokenId, // 1/1 tokenId
  numCosigns,
  walletClient,
  chainId,
  referrer0,
  referrer1,
}: {
  tokenContract: Address;
  tokenId: string;
  numCosigns: number;
  referrer0?: Address;
  referrer1?: Address;
  walletClient: WalletClient | PublicClient | TestClient;
  chainId: 8453 | 84532 | 1337;
}) => {
  const value = parseEther((numCosigns * COSIGN_COST_ETH).toFixed(3));
  const cosigner = new CatalogCosigns(walletClient, chainId);

  const cosignTokenId = await cosigner.fetchTokenId(
    tokenContract,
    BigInt(tokenId),
  );

  return await cosigner.purchaseToken(
    BigInt(value),
    cosignTokenId,
    BigInt(numCosigns),
    referrer0 ?? zeroAddress,
    referrer1 ?? zeroAddress,
  );
};
