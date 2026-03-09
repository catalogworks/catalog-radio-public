import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/Dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { X } from "@/components/icons/misc/X";
import Image from "next/image";

interface ImageLightboxProps {
  isOpen: boolean;
  imageSrc: string;
  imageAlt: string;
  onClose: () => void;
}

export const ImageLightbox = ({
  isOpen,
  imageSrc,
  imageAlt,
  onClose,
}: ImageLightboxProps) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogPortal>
      <DialogOverlay className="bg-transparent" />
      <DialogClose className="fixed right-4 top-4 z-[70] opacity-100 transition-opacity hover:cursor-pointer hover:opacity-70">
        <X title="Close" size={24} color="var(--palette-foreground)" />
      </DialogClose>
      <DialogContent
        showCloseIcon={false}
        aria-describedby={undefined}
        className="fixed left-[50%] top-[50%] z-50 min-w-fit translate-x-[-50%] translate-y-[-50%] border-none bg-transparent p-0 sm:rounded-lg"
      >
        <VisuallyHidden>
          <DialogTitle>Expanded artwork</DialogTitle>
        </VisuallyHidden>
        <div className="relative aspect-square w-[90vw] max-w-[80vh] sm:w-[80vw] md:w-[70vw]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            className="object-cover"
            fill
            priority
          />
        </div>
      </DialogContent>
    </DialogPortal>
  </Dialog>
);
