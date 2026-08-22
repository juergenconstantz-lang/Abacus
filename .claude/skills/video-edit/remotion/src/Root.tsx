import React from "react";
import { Composition } from "remotion";
import { EditedVideo, EditedVideoProps } from "./EditedVideo";
import { SubscribeButton } from "./templates/SubscribeButton";

const FPS = 30;

const editedVideoDefaultProps: EditedVideoProps = {
  beats: [
    {
      kind: "subscribe",
      from: FPS * 1,
      durationInFrames: FPS * 4,
      props: {
        channel_name: "My Channel",
        subscriber_count: "12K",
        avatar_path: "avatar.png",
        handle: "@mychannel",
      },
    },
  ],
};

export const Root: React.FC = () => {
  return (
    <>
      {/* Isolated preview of the card itself, for design review of both modes. */}
      <Composition
        id="SubscribeButton-Branded"
        component={SubscribeButton}
        durationInFrames={FPS * 4}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{
          channel_name: "My Channel",
          subscriber_count: "12K",
          avatar_path: "avatar.png",
          handle: "@mychannel",
        }}
      />
      <Composition
        id="SubscribeButton-Bare"
        component={SubscribeButton}
        durationInFrames={FPS * 4}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{}}
      />

      {/* Full pipeline entry point: routes timed beats to their templates. */}
      <Composition<any, EditedVideoProps>
        id="EditedVideo"
        component={EditedVideo}
        durationInFrames={FPS * 6}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={editedVideoDefaultProps}
      />
    </>
  );
};
