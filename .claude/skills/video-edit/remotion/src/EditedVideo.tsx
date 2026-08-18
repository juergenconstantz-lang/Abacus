import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { colors } from "./tokens";
import { SubscribeButton, SubscribeButtonProps } from "./templates/SubscribeButton";

export interface Beat {
  kind: string;
  from: number;
  durationInFrames: number;
  props?: Record<string, unknown>;
}

export interface EditedVideoProps {
  beats: Beat[];
  // Index signature so this satisfies Composition's `Record<string, unknown>`
  // Props constraint (interfaces don't get one inferred automatically).
  [key: string]: unknown;
}

// Beats of these kinds are partial overlays that must leave the speaker
// visible, so captions stay on screen underneath them. `subscribe` beats
// (SKILL.md rules 4ag/4ai) render via SubscribeButton, which defaults to a
// lower-third position -- keep `subscribe` in this list.
export const CAPTION_FRIENDLY_KINDS = ["subscribe"] as const;

const KIND_RENDERERS: Record<string, React.FC<any>> = {
  subscribe: SubscribeButton,
};

export const EditedVideo: React.FC<EditedVideoProps> = ({ beats }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: colors.raisinBlack }}>
      {beats.map((beat, i) => {
        const Renderer = KIND_RENDERERS[beat.kind];
        if (!Renderer) return null;
        return (
          <Sequence key={i} from={beat.from} durationInFrames={beat.durationInFrames}>
            <Renderer {...(beat.props as SubscribeButtonProps)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
