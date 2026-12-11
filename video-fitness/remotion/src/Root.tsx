import { Composition } from "remotion";
import { Anuncio, TOTAL_FRAMES } from "./Anuncio";
import "./fonts";

export const RemotionRoot: React.FC = () => (
  <Composition id="Anuncio" component={Anuncio} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
);
