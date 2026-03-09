// Utils
import { getFilebaseUrl } from "@/utils/links";

export const RecordPagePreviewVideo = () => {
  return (
    <section className="flex w-full items-center justify-center px-4 sm:px-10">
      {/* Desktop */}
      <div className="max-h-[85vh] w-full overflow-hidden rounded-[18px] border border-[#3b3b3b] max-sm:hidden">
        <video
          src={getFilebaseUrl("QmURdYE9cuoAsXz8juXb8fFsRDejVGAdLx1cFiN4Xzhtds")}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-auto w-full"
        />
      </div>

      {/* Mobile */}
      <div className="w-2/3 sm:hidden">
        <video
          src={getFilebaseUrl("QmQGdR5jHYvtPrYQupxWaSDLyo3cB8wToseomrGvrxaeTH")}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-auto w-full"
        />
      </div>
    </section>
  );
};
