import React, { useState } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  interpolateColors,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { colors } from "../tokens";

const { fontFamily } = loadFont();

export interface SubscribeButtonProps {
  /** config/channel.json -> name. Presence (with/without avatar) triggers branded mode. */
  channel_name?: string;
  /** config/channel.json -> subscribers, e.g. "12K". Rendered as "12K subscribers". */
  subscriber_count?: string;
  /** config/channel.json -> avatar, rewritten by render.sh to `${job}/broll/<file>`. Loaded via staticFile. */
  avatar_path?: string;
  /** config/channel.json -> handle, shown as "@handle" under the name when present. */
  handle?: string;
  /** Vertical anchor as a 0..1 fraction of frame height. Lower third by default. */
  vertical?: number;
}

// scripts/build_sfx_track.py fires the click SFX at F(1.1) and a confirm-pop
// at +1.28s -- these must stay in sync with that timing or the sound desyncs
// from the visual.
const CLICK_SECONDS = 1.1;
const CONFIRM_SECONDS = 1.28;

const SPARK_COUNT = 12;

const BellIcon: React.FC<{ color: string; rotationDeg: number; size?: number }> = ({
  color,
  rotationDeg,
  size = 20,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ transform: `rotate(${rotationDeg}deg)`, transformOrigin: "50% 0%" }}
  >
    <path
      d="M12 3c-3.31 0-6 2.69-6 6v3.5l-1.7 2.55A1 1 0 0 0 5.15 17h13.7a1 1 0 0 0 .85-1.95L18 12.5V9c0-3.31-2.69-6-6-6Z"
      fill={color}
    />
    <path
      d="M9.5 19a2.5 2.5 0 0 0 5 0h-5Z"
      fill={color}
    />
  </svg>
);

const CursorIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <path
      d="M4 2.5 19.5 9.6l-6.4 1.4-1.4 6.4L4 2.5Z"
      fill={color}
      stroke={colors.raisinBlack}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Programmatic Subscribe card. Branded mode (channel_name and/or avatar_path
 * present) draws avatar + name + subscriber count + button; bare mode
 * (config left blank) draws just the lime pill -- this is the zero-config
 * fallback and must render identically whether or not the props exist at all.
 */
export const SubscribeButton: React.FC<SubscribeButtonProps> = ({
  channel_name,
  subscriber_count,
  avatar_path,
  handle,
  vertical = 0.8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const branded = Boolean(channel_name || avatar_path);
  const showAvatar = branded && Boolean(avatar_path) && !avatarFailed;
  const showAvatarFallback = branded && !showAvatar;

  const clickF = Math.round(fps * CLICK_SECONDS);
  const confirmF = Math.round(fps * CONFIRM_SECONDS);

  // Entrance ----------------------------------------------------------
  const entranceSpring = spring({
    frame,
    fps,
    config: { damping: 200, mass: 0.6 },
    durationInFrames: Math.round(fps * 0.35),
  });
  const entranceX = interpolate(entranceSpring, [0, 1], [40, 0]);
  const entranceOpacity = interpolate(frame, [0, Math.round(fps * 0.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Cursor slide-in -> click ------------------------------------------
  const cursorStartF = Math.max(0, clickF - Math.round(fps * 0.55));
  const cursorProgress = interpolate(frame, [cursorStartF, clickF], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const cursorFadeOutStart = confirmF + Math.round(fps * 0.12);
  const cursorFadeOutEnd = confirmF + Math.round(fps * 0.32);
  const cursorOpacity = interpolate(
    frame,
    [cursorStartF, cursorStartF + Math.round(fps * 0.1), cursorFadeOutStart, cursorFadeOutEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Click press ---------------------------------------------------------
  const pressDip = interpolate(frame, [clickF - 2, clickF, clickF + 5], [1, 0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Morph: Subscribe (lime) -> SUBSCRIBED (raisin) -----------------------
  const morph = interpolate(frame, [clickF, confirmF], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const subscribed = morph > 0.5;
  const pillBg = interpolateColors(morph, [0, 1], [colors.lime, colors.raisinBlackMuted]);
  const pillFg = interpolateColors(morph, [0, 1], [colors.raisinBlack, colors.white]);

  // Bell wiggle: a few decaying oscillations right after the morph lands.
  const wiggleT = Math.max(0, frame - confirmF);
  const wiggleDeg = Math.sin(wiggleT * 0.9) * Math.exp(-wiggleT / 10) * 14;

  // Lime spark-ring burst on click.
  const sparkT = frame - clickF;
  const sparkWindow = Math.round(fps * 0.6);
  const sparkActive = sparkT >= 0 && sparkT < sparkWindow;
  const sparkProgress = interpolate(sparkT, [0, sparkWindow], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const sparkOpacity = interpolate(
    sparkT,
    [0, Math.round(sparkWindow * 0.25), sparkWindow],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const avatarInitial = (channel_name ?? "").trim().charAt(0).toUpperCase() || "?";

  const button = (
    <div style={{ position: "relative", display: "inline-flex" }}>
      {sparkActive &&
        Array.from({ length: SPARK_COUNT }).map((_, i) => {
          const angle = (i / SPARK_COUNT) * Math.PI * 2 + random(`subscribe-spark-angle-${i}`) * 0.4;
          const radius = interpolate(sparkProgress, [0, 1], [8, 34 + random(`subscribe-spark-radius-${i}`) * 12]);
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 5,
                height: 5,
                borderRadius: 999,
                backgroundColor: colors.lime,
                opacity: sparkOpacity,
                transform: `translate(${x - 2.5}px, ${y - 2.5}px)`,
              }}
            />
          );
        })}
      <div
        style={{
          transform: `scale(${pressDip})`,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 22px",
          borderRadius: 999,
          backgroundColor: pillBg,
          color: pillFg,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: 0.2,
          whiteSpace: "nowrap",
        }}
      >
        {subscribed ? <BellIcon color={pillFg} rotationDeg={wiggleDeg} /> : null}
        <span>{subscribed ? "SUBSCRIBED" : "Subscribe"}</span>
      </div>
      <div
        style={{
          position: "absolute",
          right: -6,
          bottom: -6,
          opacity: cursorOpacity,
          transform: `translate(${interpolate(cursorProgress, [0, 1], [46, 0])}px, ${interpolate(
            cursorProgress,
            [0, 1],
            [30, 0],
          )}px)`,
        }}
      >
        <CursorIcon color={colors.white} />
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 64,
          top: `${vertical * 100}%`,
          transform: `translate(${entranceX}px, -50%)`,
          opacity: entranceOpacity,
          fontFamily,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        {branded && (
          <>
            {showAvatar && avatar_path ? (
              <Img
                src={staticFile(avatar_path)}
                onError={() => setAvatarFailed(true)}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  objectFit: "cover",
                  flexShrink: 0,
                }}
              />
            ) : showAvatarFallback ? (
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  backgroundColor: colors.lime,
                  color: colors.raisinBlack,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {avatarInitial}
              </div>
            ) : null}
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {channel_name && (
                <span style={{ color: colors.white, fontWeight: 700, fontSize: 24, lineHeight: 1.1 }}>
                  {channel_name}
                </span>
              )}
              <span style={{ color: colors.textMuted, fontSize: 16, lineHeight: 1.1 }}>
                {handle ? `${handle} · ` : ""}
                {subscriber_count ? `${subscriber_count} subscribers` : ""}
              </span>
            </div>
          </>
        )}
        {button}
      </div>
    </AbsoluteFill>
  );
};
