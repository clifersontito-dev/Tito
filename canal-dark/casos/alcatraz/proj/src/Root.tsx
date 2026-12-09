import { Composition } from "remotion";
import { LongVideo } from "./LongVideo";
import blocos from "./blocos.json";
import "./fonts";

export const RemotionRoot: React.FC = () => (
  <Composition id="AlcatrazLongo" component={LongVideo} durationInFrames={Math.round(blocos.total * 30)} fps={30} width={1920} height={1080} />
);
