import React, { useEffect } from "react";

export const useHoverSpeed = (
  ref: React.RefObject<HTMLDivElement | null>,
  rate = 0.3,
) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const [anim] = el.getAnimations({ subtree: false });
    if (!anim) return; // no keyframe yet

    const slow = () => anim.updatePlaybackRate(rate); // 0.3 × speed
    const normal = () => anim.updatePlaybackRate(1);

    el.addEventListener("pointerenter", slow);
    el.addEventListener("pointerleave", normal);

    return () => {
      el.removeEventListener("pointerenter", slow);
      el.removeEventListener("pointerleave", normal);
    };
  }, [ref, rate]);
};
