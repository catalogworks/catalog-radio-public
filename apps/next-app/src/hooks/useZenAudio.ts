// Hooks
import { useState, useCallback, useRef } from "react";

// Types
import type {
  ExportedPatch,
  ExportedParameter,
  ExportedBuffer,
  ExportedClick,
} from "@/types/zen";

import type { Howl } from "@catalogworks/howler";
import { captureException, setContext } from "@sentry/nextjs";

export type WorkletType = "tape" | null;

interface WorkletState {
  node: AudioWorkletNode | null;
  patch: ExportedPatch | null;
}

export const useZenAudio = (
  howl: Howl | null,
  initialVolume: number,
  isTapeFxEnabled: boolean,
) => {
  const audioContextRef = useRef<AudioContext>(undefined);

  // note: has support for different effects -- for now, just one is used
  const workletStatesRef = useRef<Record<string, WorkletState>>({
    tape: { node: null, patch: null },
  });

  const [ready, setReady] = useState(false);
  const [activeWorklet, setActiveWorklet] = useState<WorkletType>("tape");
  const [enabled, setEnabled] = useState(false);
  const mediaElementSource = useRef<MediaElementAudioSourceNode>(undefined);
  const isLoading = useRef(false);

  const gainNode = useRef<GainNode | null>(null);

  const updateWorkletVolume = (value: number) => {
    gainNode.current?.gain.setValueAtTime(
      value,
      gainNode.current.context.currentTime + 0.01,
    );
  };

  // Initialize worklets
  const initializeWorklet = useCallback(
    (howl: Howl): Promise<void> => {
      return new Promise((resolve) => {
        if (!isTapeFxEnabled) {
          resolve();
          return;
        }
        const init = async (type: "tape") => {
          if (workletStatesRef.current[type].node || isLoading.current) {
            return;
          }

          isLoading.current = true;

          const fileName = "tape.zen";
          const response = await fetch(`/assets/fx/${fileName}`);
          const patch = {
            ...(await response.json()),
            id: type,
          } as ExportedPatch;

          const ctx = new AudioContext({
            sampleRate: 44100, // required for the time being (will need to adjust patch to allow different sample rates)
          });

          audioContextRef.current = ctx;

          // Create blob from worklet code
          const blob = new Blob([patch.workletCode], {
            type: "text/javascript",
          });
          const workletUrl = URL.createObjectURL(blob);

          gainNode.current = ctx.createGain();
          gainNode.current.gain.value = initialVolume;

          try {
            await ctx.audioWorklet.addModule(workletUrl);

            // extract the processor name from the worklet code
            const processorMatch = patch.workletCode.match(
              /registerProcessor\("([^"]+)",/,
            );
            const processorName = processorMatch
              ? processorMatch[1]
              : "processor";

            // Create worklet node with extracted name
            const workletNode = new AudioWorkletNode(ctx, processorName, {
              channelInterpretation: "discrete",
              numberOfInputs: 2, // stereo input
              numberOfOutputs: 1, // 1 output of 2 (output) channels -> stereo output
              channelCount: 2,
              outputChannelCount: [2],
            });

            // Store worklet state
            workletStatesRef.current[type] = {
              node: workletNode,
              patch: patch,
            };

            // Initialize parameters to defaults
            patch.parameters.forEach((param: ExportedParameter) => {
              if (param.defaultValue !== undefined) {
                setParameter(param, param.defaultValue, workletNode);
              }
            });
            workletNode.port.postMessage({ type: "ready" });
          } catch (error) {
            console.error(`Error initializing ${type} worklet:`, error);
            setContext("audioworklet", { workletType: "tape" });
            captureException(error);
          } finally {
            URL.revokeObjectURL(workletUrl);
            isLoading.current = false;
          }
        };

        init("tape").then((x) => {
          updateConnection(true, howl);
          setReady(true);
          resolve();
        });
      });
    },
    [howl, isTapeFxEnabled],
  );

  const updateConnection = useCallback(
    (enabled: boolean, howl: Howl | null) => {
      const ctx = audioContextRef.current;
      if (!isTapeFxEnabled || !howl || !ctx || !gainNode.current) {
        return;
      }

      // Get first sound's AudioContext
      // @ts-ignore
      const sound = howl._sounds[0];
      if (!sound) return;

      // converts <audio/> tag into an web-audio node, that we can connect to the audioworklet
      if (!mediaElementSource.current) {
        mediaElementSource.current = ctx.createMediaElementSource(sound._node);
      }

      const activeWorkletNode = activeWorklet
        ? workletStatesRef.current[activeWorklet].node
        : null;

      const node = mediaElementSource.current;
      if (node) {
        if (enabled && activeWorkletNode) {
          node.disconnect();
          node.connect(activeWorkletNode);
          activeWorkletNode.disconnect();
          activeWorkletNode.connect(gainNode.current);
          gainNode.current.connect(ctx.destination);
        } else {
          node.disconnect();
          node.connect(ctx.destination);
        }
      }
    },
    [enabled, activeWorklet, howl, isTapeFxEnabled],
  );

  /**
   * updates a parameter in the current AudioWorklet
   * @param param - parameter to update
   * @param value - value to update parameter with
   * */
  const setParameter = (
    param: ExportedParameter | ExportedBuffer | ExportedClick,
    value: number,
    workletNode?: AudioWorkletNode,
    time?: number, // seconds from now
  ) => {
    if (!activeWorklet) return;

    if (!workletNode) {
      workletNode = workletStatesRef.current[activeWorklet].node || undefined;
    }
    const ctx = audioContextRef.current;

    if (workletNode && ctx) {
      const idx = param.idx;

      const payload = {
        type: time !== undefined ? "schedule-set" : "memory-set",
        body: {
          idx,
          value,
          time: time !== undefined ? time * 44100 : undefined, // scheduling is sample accurate
        },
      };
      workletNode.port.postMessage(payload);
    }
  };

  // Get the current active patch, defaulting to tape if none selected
  const currentPatch = workletStatesRef.current[activeWorklet || "tape"]?.patch;

  return {
    ready,
    patch: currentPatch,
    workletNode: activeWorklet
      ? { current: workletStatesRef.current[activeWorklet]?.node }
      : { current: null },
    fxEnabled: enabled,
    activeWorklet,
    audioContext: audioContextRef.current,
    setParameter,
    setActiveWorklet,
    setFxEnabled: setEnabled,
    updateWorkletVolume,
    initializeWorklet,
  };
};
