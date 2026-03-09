import Image from "next/image";

export const SuccessIcon = ({ size = 24 }) => (
  <div className="min-h-6 min-w-6">
    <Image
      alt="Share"
      src="/assets/icons/misc/check.svg"
      width={size}
      height={size}
      className="object-fill"
      draggable={false}
    />
  </div>
);

export const ErrorIcon = ({ size = 24 }) => (
  <div className="min-h-6 min-w-6">
    <Image
      alt="Error"
      src="/assets/icons/misc/error.svg"
      width={size}
      height={size}
      className="object-fill"
      draggable={false}
    />
  </div>
);
