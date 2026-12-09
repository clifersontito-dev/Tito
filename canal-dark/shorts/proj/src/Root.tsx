import { Composition } from "remotion";
import { ShortVideo, ShortData } from "./ShortVideo";
import { SHORTS } from "./shorts/lista";
import "./fonts";

export const RemotionRoot: React.FC = () => (
  <>
    {(SHORTS as ShortData[]).map((d) => (
      <Composition key={d.id} id={d.id} component={ShortVideo} defaultProps={{ data: d }} durationInFrames={Math.round(d.total * 30)} fps={30} width={1080} height={1920} />
    ))}
  </>
);
