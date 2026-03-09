// Hooks
import {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { usePlayer } from "./MusicPlayerContext";
import { usePaymentMethod } from "@/hooks/usePaymentMethod";
import { useTokenBalances } from "@/hooks/useTokenBalances";

// Utils
import { calculatePayPalFee } from "@/utils/paypal";
import { generateUUID } from "@/utils/id";

// Types
import { CheckoutView } from "@/constants/forms/checkout";
import type { GetUserPaymentMethodQuery } from "@/gql/types/__generated__/hasura/graphql";
import type { PayPalVaultResponse } from "@/types/paypal";
import type { PriceInfo } from "@/types/price";

type CheckoutContextType = {
  dataClientToken?: string;
  view: CheckoutView;
  price?: number;
  inputtedPrice?: number;
  requestId: string;
  priceInfo: PriceInfo | null;
  ethBalance: number | null;
  usdcBalance: number | null;
  isUsdcPayment: boolean;
  userPaymentMethod?: GetUserPaymentMethodQuery["user_payment_methods_by_pk"];
  storedUserPaymentMethod?: GetUserPaymentMethodQuery["user_payment_methods_by_pk"];
  paypalVaultResponse?: PayPalVaultResponse;
  savePreferredCard: boolean;
  orderId: string | null;
  isBuying: boolean;
  confirmed: boolean;
  error?: string;
  setDataClientToken: (dataClientToken?: string) => void;
  setView: (view: CheckoutView) => void;
  setPrice: (price: number) => void;
  setInputtedPrice: (price: number) => void;
  setIsUsdcPayment: (isUsdcPayment: boolean) => void;
  setOrderId: (orderId: string | null) => void;
  setIsBuying: (isBuying: boolean) => void;
  setConfirmed: (confirmed: boolean) => void;
  setError: (error?: string) => void;
  reset: () => void;
  setSavePreferredCard: React.Dispatch<React.SetStateAction<boolean>>;
  setUserPaymentMethod: React.Dispatch<
    React.SetStateAction<
      GetUserPaymentMethodQuery["user_payment_methods_by_pk"] | undefined
    >
  >;
  loadPaymentMethod: () => void;
};

const CheckoutContext = createContext<CheckoutContextType | undefined>(
  undefined,
);

export const CheckoutProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [dataClientToken, setDataClientToken] = useState<string | undefined>();
  const [view, setView] = useState(CheckoutView.PriceInput);
  const [price, setPrice] = useState<number | undefined>();
  const [inputtedPrice, setInputtedPrice] = useState<number | undefined>();
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isBuying, setIsBuying] = useState(false);
  const [isUsdcPayment, setIsUsdcPayment] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [savePreferredCard, setSavePreferredCard] = useState(false);
  const [requestId, setRequestId] = useState(generateUUID());
  const [priceInfo, setPriceInfo] = useState<PriceInfo | null>(null);

  const {
    paypalVaultResponse,
    userPaymentMethod,
    loadPaymentMethod,
    setUserPaymentMethod,
  } = usePaymentMethod();

  const { ethBalance, usdcBalance } = useTokenBalances();

  const [storedUserPaymentMethod, setStoredUserPaymentMethod] = useState<
    GetUserPaymentMethodQuery["user_payment_methods_by_pk"] | undefined
  >(undefined);

  useEffect(() => {
    if (userPaymentMethod) {
      // keep track of card on file (even when they choose to use a different payment method)
      setStoredUserPaymentMethod(userPaymentMethod);
    }
  }, [userPaymentMethod]);

  const { setCheckoutData } = usePlayer();

  useEffect(() => {
    // calculate price info for an inputted price
    const tax = 0;
    const paypalFee = isUsdcPayment ? 0 : calculatePayPalFee(inputtedPrice);
    const gasFeeEth = isUsdcPayment ? 0.00001 : 0; // TODO — use realtime gas fee
    const gasFeeUsd = gasFeeEth ? gasFeeEth * 1000 : 0; // TODO — convert gas fee to USD
    const total =
      (inputtedPrice ?? 0) + (gasFeeUsd ? gasFeeUsd : paypalFee + tax);
    setPriceInfo({
      gasFeeUsd,
      gasFeeEth,
      totalPrice: total,
      paypalFee,
      tax,
    });
  }, [isUsdcPayment, inputtedPrice]);

  useEffect(() => {
    if (userPaymentMethod?.default_payment_method === "USDC") {
      setIsUsdcPayment(true);
    }
  }, [userPaymentMethod]);

  const reset = useCallback(() => {
    setCheckoutData(null);
    setView(CheckoutView.PriceInput);
    setInputtedPrice(undefined);
    setIsUsdcPayment(userPaymentMethod?.default_payment_method === "USDC");
    setOrderId(null);
    setIsBuying(false);
    setConfirmed(false);
    setError(undefined);
    setRequestId(generateUUID());
    setPriceInfo(null);
  }, [userPaymentMethod, setCheckoutData]);

  useEffect(() => {
    if (error) {
      setRequestId(generateUUID());
    }
  }, [error]);

  return (
    <CheckoutContext.Provider
      value={{
        userPaymentMethod,
        dataClientToken,
        view,
        price, // used to avoid re-fetching cosign USD price
        inputtedPrice,
        priceInfo,
        ethBalance,
        usdcBalance,
        isUsdcPayment,
        requestId,
        orderId,
        savePreferredCard,
        paypalVaultResponse,
        storedUserPaymentMethod,
        isBuying,
        confirmed,
        error,
        setDataClientToken,
        setView,
        setPrice,
        setInputtedPrice,
        setIsUsdcPayment,
        setOrderId,
        setIsBuying,
        setConfirmed,
        setError,
        reset,
        setSavePreferredCard,
        setUserPaymentMethod,
        loadPaymentMethod,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (context === undefined) {
    throw new Error("useCheckout must be used within <CheckoutProvider>");
  }
  return context;
};
