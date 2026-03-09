// Hooks
import { useCallback, useEffect, useRef, useState } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { getUserPaymentMethod } from "@/utils/api/paymentMethods";
import { captureException, setContext } from "@sentry/nextjs";
import { toast } from "sonner";

// Types
import type { GetUserPaymentMethodQuery } from "@/gql/types/__generated__/hasura/graphql";
import type { PayPalVaultResponse } from "@/types/paypal";

type PaymentCache = {
  [vaultId: string]: PayPalVaultResponse;
};

export const usePaymentMethod = () => {
  const { userId, jwt } = useUser();
  const [userPaymentMethod, setUserPaymentMethod] = useState<
    GetUserPaymentMethodQuery["user_payment_methods_by_pk"] | undefined
  >();
  const [paypalVaultResponse, setPayPalVaultResponse] = useState<
    PayPalVaultResponse | undefined
  >();
  const [isLoading, setIsLoading] = useState(false);
  const isFetchingUserPayment = useRef(false);
  const vaultCache = useRef<PaymentCache>({});

  // fetches user payment method
  const loadPaymentMethod = useCallback(async () => {
    if (!userId || !jwt || isFetchingUserPayment.current) return;

    isFetchingUserPayment.current = true;

    try {
      setIsLoading(true);
      setPayPalVaultResponse(undefined);
      const userPaymentMethod = await getUserPaymentMethod(userId, jwt);

      if (!userPaymentMethod) {
        setIsLoading(false);
        isFetchingUserPayment.current = false;
      }
      setUserPaymentMethod(userPaymentMethod);
    } catch (error) {
      console.error("Payment method fetch error:", error);
      setContext("userId", { userId });
      captureException(error);
    } finally {
    }
  }, [userId, jwt]);

  // fetches PayPal vault response when userPaymentMethod changes
  useEffect(() => {
    const fetchVaultData = async () => {
      if (!userPaymentMethod?.paypal_vault_id) {
        setIsLoading(false);
        return;
      }

      const vaultId = userPaymentMethod.paypal_vault_id;

      try {
        const existingVaultResponse = vaultCache.current[vaultId];
        if (existingVaultResponse) {
          setPayPalVaultResponse(existingVaultResponse);
        } else {
          const res = await fetch("/api/paypalMaskedCards", {
            method: "POST",
            body: JSON.stringify({ paypalVaultId: vaultId }),
          });

          if (!res.ok) {
            throw new Error(`PayPal API error: ${res.status}`);
          }

          const json: PayPalVaultResponse = await res.json();
          vaultCache.current[vaultId] = json;
          setPayPalVaultResponse(json);
        }
      } catch (error) {
        toast.error(
          "Failed to fetch PayPal card information. Please try again later.",
        );
        console.error("PayPal fetch error:", error);
        captureException(error);
      } finally {
        setIsLoading(false);
        isFetchingUserPayment.current = false;
      }
    };

    fetchVaultData();
  }, [userPaymentMethod]);

  return {
    userPaymentMethod,
    paypalVaultResponse,
    isLoading,
    setUserPaymentMethod,
    loadPaymentMethod,
  };
};
