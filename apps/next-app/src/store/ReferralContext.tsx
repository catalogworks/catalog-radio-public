"use client";

// Hooks ────────────────────────────────────────────────────────────────────
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useRef,
  useCallback,
} from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useUser } from "./UserContext";

// Types
import type { Address } from "viem";

// Utils -------------------------------------------------------------------
import {
  getReferralCodeForUser,
  getUserByReferralCode,
} from "@/utils/referralRewards";


/* ──────────────────────────────────────────────────────────────────────────
   Local-storage helpers  (changed to ***map storage***)
   ─────────────────────────────────────────────────────────────────────── */

const REF_STORAGE_KEY = "referralRewards"; // one key holds a map
const REF_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 1 week

export interface Referral {
  referralId: Address; // account that originated the referral
  creatorId: Address; // creator page that was visited
}

interface StoredReferral extends Referral {
  expiresAt: number;
}
type ReferralMap = Record<Address, StoredReferral>;

const loadReferralForCreator = (creatorId: Address): Referral | null => {
  try {
    const raw = localStorage.getItem(REF_STORAGE_KEY);
    if (!raw) return null;

    const map: ReferralMap = JSON.parse(raw);
    const stored = map[creatorId];
    if (!stored) return null;

    if (Date.now() > stored.expiresAt) {
      // expired → clean up
      delete map[creatorId];
      localStorage.setItem(REF_STORAGE_KEY, JSON.stringify(map));
      return null;
    }
    return { referralId: stored.referralId, creatorId: stored.creatorId };
  } catch {
    return null;
  }
};

const saveReferralForCreator = (r: Referral) => {
  try {
    const raw = localStorage.getItem(REF_STORAGE_KEY);
    const map: ReferralMap = raw ? JSON.parse(raw) : {};
    map[r.creatorId] = { ...r, expiresAt: Date.now() + REF_TTL_MS };
    localStorage.setItem(REF_STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* ignore quota errors */
  }
};

/* ──────────────────────────────────────────────────────────────────────────
   React context
   ─────────────────────────────────────────────────────────────────────── */

type ReferralContextType = {
  currentReferral: Referral | null; // **scoped to creator**
  setCreatorId: (creatorId: Address | null) => void;
  referralCode: string | null; // logged-in user's own code
};

const ReferralContext = createContext<ReferralContextType | undefined>(
  undefined,
);

export const ReferralProvider = ({ children }: { children: ReactNode }) => {
  /* ---------------------------------------------------------------------
     State
  --------------------------------------------------------------------- */
  const [creatorId, setCreatorId] = useState<Address | null>(null);

  /** Map<creatorId, Referral>  */
  const [referralsByCreator, setReferralsByCreator] = useState<
    Record<Address, Referral>
  >({});

  const [creatorIdProcessed, setCreatorIdProcessed] = useState<{
    [pathname: string]: boolean;
  }>({});
  const [userReferralCode, setUserReferralCode] = useState<string | null>(null);
  const [incomingRefProcessed, setIncomingRefProcessed] = useState<{
    [x: string]: boolean;
  }>({});
  const hasAppendedOwnRef = useRef<{ [x: string]: boolean }>({});

  /* ---------------------------------------------------------------------
     Routing & session helpers
  --------------------------------------------------------------------- */
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { session } = useUser();

  /* ---------------------------------------------------------------------
     Reset per-page guard when pathname OR creatorId changes
  --------------------------------------------------------------------- */
  useEffect(() => {
    hasAppendedOwnRef.current[pathname] = false;
  }, [pathname, creatorId]);

  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname, creatorId]);

  const processCreatorId = useCallback((creatorId: Address | null) => {
    setCreatorId(creatorId);
    if (creatorId) {
      setCreatorIdProcessed((prev) => ({
        ...prev,
        [pathnameRef.current]: true,
      }));
    }
  }, []);

  useEffect(() => {
    // on creator change set
    if (creatorId) {
      setCreatorIdProcessed((prev) => ({
        ...prev,
        [pathnameRef.current]: true,
      }));
    }
  }, [creatorId]);

  /* ---------------------------------------------------------------------
     1. Grab logged-in user's referral code
  --------------------------------------------------------------------- */
  useEffect(() => {
    if (!session?.address) {
      setUserReferralCode(null);
      return;
    }

    let cancelled = false;
    getReferralCodeForUser(session.address).then((res) => {
      if (!cancelled && res.success && res.referralCode) {
        setUserReferralCode(res.referralCode);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [session?.address]);

  /* ---------------------------------------------------------------------
     2. Consume inbound ?ref= param (per navigation)
  --------------------------------------------------------------------- */
  useEffect(() => {
    if (!creatorId) return;

    if (!creatorIdProcessed[pathname]) {
      return;
    }
    setIncomingRefProcessed((prev) => ({ ...prev, [pathname]: false }));

    const incomingRef = searchParams.get("ref");
    const done = () =>
      setIncomingRefProcessed((prev) => ({ ...prev, [pathname]: true }));

    const updateState = (ref: Referral | null) => {
      setReferralsByCreator((prev) =>
        ref ? { ...prev, [creatorId]: ref } : prev,
      );
    };

    if (incomingRef && incomingRef !== userReferralCode) {
      getUserByReferralCode(incomingRef).then((res) => {
        if (res.success && res.userId) {
          if (res.userId === session?.address) {
            // Own link → load any previously stored record
            updateState(loadReferralForCreator(creatorId));
          } else {
            const ref: Referral = { referralId: res.userId, creatorId };
            saveReferralForCreator(ref);
            updateState(ref);
          }
        } else {
          updateState(null); // invalid code
        }
        done();
      });
    } else {
      // No param → fall back to storage
      updateState(loadReferralForCreator(creatorId));
      setTimeout(done, 10);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    creatorIdProcessed,
    pathname,
    searchParams.toString(),
    creatorId,
    userReferralCode,
    session,
  ]);

  /* ---------------------------------------------------------------------
     3. After consumption, append user's own ?ref= for sharing
  --------------------------------------------------------------------- */
  useEffect(() => {
    if (
      !creatorId ||
      !userReferralCode ||
      !incomingRefProcessed[pathname] ||
      !creatorIdProcessed[pathname] ||
      hasAppendedOwnRef.current[pathname]
    )
      return;

    const params = new URLSearchParams(searchParams.toString());
    if (params.get("ref") !== userReferralCode) {
      params.set("ref", userReferralCode);
      router.replace(`${pathname}?${params.toString()}`);
    }
    hasAppendedOwnRef.current[pathname] = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingRefProcessed, userReferralCode, pathname, creatorIdProcessed]);

  /* ---------------------------------------------------------------------
     Derived value: referral for THIS creator
  --------------------------------------------------------------------- */
  const currentReferral =
    creatorId && referralsByCreator[creatorId]
      ? referralsByCreator[creatorId]
      : null;

  /* --------------------------------------------------------------------- */
  return (
    <ReferralContext.Provider
      value={{
        setCreatorId: processCreatorId,
        currentReferral,
        referralCode: userReferralCode,
      }}
    >
      {children}
    </ReferralContext.Provider>
  );
};

/* Hook helper ------------------------------------------------------------ */
export const useReferral = () => {
  const ctx = useContext(ReferralContext);
  if (!ctx)
    throw new Error("useReferral must be used within <ReferralProvider>");
  return ctx;
};
