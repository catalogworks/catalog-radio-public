// Components
import { Input } from "@/components/ui/Input";
import {
  Credenza,
  CredenzaBody,
  CredenzaFooter,
  CredenzaContent,
  CredenzaDescription,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/Credenza";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/Form";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";

// Hooks
import { useCallback, useState } from "react";
import { useUser } from "@/store/UserContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

// Utils
import { updateEmail } from "@/actions/users";
import { toast } from "sonner";
import { z } from "zod";

const emailSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .email("Please enter a valid email address")
    .trim()
    .toLowerCase(),
});

type EmailFormValues = z.infer<typeof emailSchema>;

type EmailCollectionCredenzaProps = {
  setHasConfirmedEmail: React.Dispatch<React.SetStateAction<boolean>>;
};

export const EmailCollectionCredenza = ({
  setHasConfirmedEmail,
}: EmailCollectionCredenzaProps) => {
  const { userId, jwt } = useUser();

  const [saving, setSaving] = useState(false);

  // dedicated form for submitting an artist email
  const form = useForm<EmailFormValues>({
    defaultValues: { email: "" },
    mode: "onChange",
    resolver: zodResolver(emailSchema),
  });

  const {
    control,
    formState: { isValid },
  } = form;

  const inputValue = useWatch({ control, name: "email" });

  const handleContinue = useCallback(async () => {
    if (!userId || !jwt) return;
    setSaving(true);
    const { success } = await updateEmail(userId, inputValue, jwt);
    if (success) {
      setHasConfirmedEmail(true);
    } else {
      toast.error("There was an error saving your email. Please try again.");
    }
    setSaving(false);
  }, [userId, jwt, inputValue, setHasConfirmedEmail]);

  return (
    <Credenza open={true}>
      <CredenzaContent showCloseIcon={false} className="w-[375px]">
        <CredenzaHeader>
          <CredenzaTitle>Add email to upload</CredenzaTitle>
        </CredenzaHeader>
        <CredenzaBody className="flex flex-col items-center gap-5">
          <CredenzaDescription asChild>
            <div className="flex flex-col gap-4">
              <Text variant="textSmall" className="text-foreground">
                We appreciate you using your own wallet (!) To upload, we
                require an email so that we can send payout statements and
                account updates.
              </Text>
            </div>
          </CredenzaDescription>
        </CredenzaBody>
        <CredenzaFooter className="text-foreground">
          <div className="flex w-full flex-col gap-4">
            <FormField
              control={control}
              name="email"
              render={({ field }) => (
                <FormItem className="mt-2 w-full gap-3">
                  <FormControl>
                    <Input
                      placeholder="Email address"
                      className="w-full"
                      autoFocus
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              variant="brand"
              onClick={handleContinue}
              disabled={!isValid || saving}
            >
              {saving ? "Loading..." : "Add email"}
            </Button>
          </div>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
};
