"use client";

// Components
import { ProfileForm } from "./Profile/ProfileForm";
import { NameForm } from "./Name/NameForm";
import { Welcome } from "./Welcome/Welcome";

// Hooks
import { animated, useTransition } from "@react-spring/web";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useEffect, useRef, useState } from "react";
import { useSignup } from "@/store/SignupContext";
import { useUser } from "@/store/UserContext";

// Utils
import { type Address, isAddress } from "viem";

// Constants
import { SUPPORTED_IMAGE_FORMATS_STRING } from "@/constants/forms/upload/upload";

export type ImageUploadProps = {
  imageSrc: string | null;
  isUploading: boolean;
  handleClick: () => void;
  handleDrop: (event: React.DragEvent<HTMLButtonElement>) => void;
};

export const SignupFlow = () => {
  const { session } = useUser();

  const {
    address,
    name,
    isArtist: isLegacyArtist,
    isC2Artist,
    isLabel,
  } = session ?? {};

  const isArtist = isLegacyArtist && isC2Artist;

  const { view, form } = useSignup();
  const { setValue } = form;

  const {
    fileInputRef,
    imageSrc,
    isUploading,
    handleClick,
    handleImageChange,
  } = useImageUpload({ showToasts: false });

  const { refreshUser } = useUser();

  const [nameAndHandleUpdated, setNameAndHandleUpdated] = useState(false);

  // refresh user after name/handle are updated
  // biome-ignore lint/correctness/useExhaustiveDependencies: avoid infinite loop
  useEffect(() => {
    if (nameAndHandleUpdated) refreshUser(true);
  }, [nameAndHandleUpdated]);

  // populate userId
  useEffect(() => {
    if (address) setValue("userId", address?.toLowerCase() as Address);
  }, [address, setValue]);

  // populate custom display name if one exists
  useEffect(() => {
    if (name && !isAddress(name)) setValue("name", name);
  }, [name, setValue]);

  // pass image upload props to forms that need them
  const imageUploadProps = { imageSrc, isUploading, handleClick };

  const isFirstRender = useRef(true); // prevents animation from skeleton --> first render

  const transitions = useTransition(view, {
    key: view,
    from: { opacity: 0, transform: "translateX(16px)" },
    enter: { opacity: 1, transform: "translateX(0)" },
    leave: { opacity: 0, transform: "translateX(-16px)" },
    config: { duration: 200 },
    onRest: () => {
      isFirstRender.current = false;
    },
  });

  // drag & drop support for <AvatarInput />
  const handleDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer?.files[0];
    // biome-ignore lint/suspicious/noExplicitAny:
    if (file) handleImageChange({ target: { files: [file] } } as any);
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        accept={SUPPORTED_IMAGE_FORMATS_STRING}
        onChange={handleImageChange}
        disabled={isUploading}
        className="hidden"
      />
      {transitions((style, item) => (
        // @ts-ignore
        <animated.div
          key={item}
          style={style}
          className="absolute flex w-full flex-col items-center"
        >
          {{
            WELCOME: <Welcome />,
            NAME: (
              <NameForm
                isArtist={!!isArtist}
                isLabel={!!isLabel}
                nameAndHandleUpdated={nameAndHandleUpdated}
                setNameAndHandleUpdated={setNameAndHandleUpdated}
              />
            ),
            PROFILE: (
              <ProfileForm {...imageUploadProps} handleDrop={handleDrop} />
            ),
          }[item] ?? null}
        </animated.div>
      ))}
    </>
  );
};
