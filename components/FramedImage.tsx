import Image from "next/image";
import Reveal from "./Reveal";

type Props = {
  src: string;
  alt: string;
  /** Which side the coloured accent sits on. */
  side?: "left" | "right";
  accent?: "gold" | "blue";
  priority?: boolean;
};

/**
 * Photo with layered offset shapes: a soft panel behind one corner and an
 * angled accent band wrapping the opposite edge and the bottom.
 */
export default function FramedImage({ src, alt, side = "left", accent = "gold", priority }: Props) {
  return (
    <Reveal className={`framed framed-${side} framed-${accent}`}>
      <div className="framed-panel" aria-hidden />
      <div className="framed-accent" aria-hidden />
      <div className="framed-photo">
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" priority={priority} />
      </div>
    </Reveal>
  );
}
