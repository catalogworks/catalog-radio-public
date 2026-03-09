// Types
import type {
  ExportedBuffer,
  ExportedClick,
  ExportedParameter,
  ExportedPatch,
} from "@/types/zen";

// Hooks
import { useCallback, useRef } from "react";

// Hook for controlling parameters within the Tape FX AudioWorklet
export const useTapeParameters = (
  patchRef: React.RefObject<ExportedPatch | null>,
  setParameter: (
    param: ExportedParameter | ExportedBuffer | ExportedClick,
    value: number,
    workletNode?: AudioWorkletNode,
    time?: number,
  ) => void,
) => {
  // cache to store parameters by name
  const parameterCacheRef = useRef<
    Map<string, ExportedParameter | ExportedClick>
  >(new Map());

  // Helper to get a parameter by name, checking the cache first.
  const getParameterByName = useCallback((name: string) => {
    // Check if the parameter is already cached.
    let param = parameterCacheRef.current.get(name);
    if (param) return param;

    // Try to find the parameter in patch.parameters or patch.clicks.
    param =
      patchRef.current?.parameters.find((x) => x.name === name) ||
      patchRef.current?.clicks.find((x) => x.name === name);
    if (param) {
      // Cache it for next time.
      parameterCacheRef.current.set(name, param);
    }
    return param;
  }, []);

  // Helper to update a parameter from cache (if it exists).
  const updateParameterFromCache = useCallback(
    (name: string, value: number, time = 0.001) => {
      const param = getParameterByName(name);
      if (param) {
        setParameter(param, value, undefined, time);
      }
    },
    [getParameterByName],
  );

  const setPlaybackRateSmoothness = (value: number, time = 0) =>
    updateParameterFromCache("playbackRateSmoothness", value, time);

  const setPlaybackRate = (value: number, time = 0) =>
    updateParameterFromCache("playbackRate", value, time);

  return {
    updateParameterFromCache,
    setPlaybackRateSmoothness,
    setPlaybackRate,
  };
};
