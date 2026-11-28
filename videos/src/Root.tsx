import { Composition } from "remotion";
import { Promo30, DURATION } from "./videos/promo30/Film";

type Props = { fps: number; debug: boolean };

export const Root = () => (
  <Composition
    id="Promo30"
    component={Promo30}
    width={1080}
    height={1920}
    fps={60}
    durationInFrames={Math.round(DURATION * 60)}
    defaultProps={{ fps: 60, debug: false } as Props}
    calculateMetadata={({ props }) => ({ fps: props.fps, durationInFrames: Math.round(DURATION * props.fps) })}
  />
);
