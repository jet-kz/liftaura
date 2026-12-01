import Reveal from "./Reveal";
export default function FounderSection() {
  return (
    <section className="section bg-white">
      <div className="container">
        <Reveal className="max-w-800 mx-auto">
          <span className="eyebrow">About the Founder</span>
          <h2 className="section-title mb-6">
            Okorote <span className="gradient-text-dark">Chimkwanum</span>
          </h2>

          <p className="text-lg font-medium text-dark mb-5 leading-relaxed">
            Okorote Chimkwanum is the Founder of Liftaura Initiative Concept, a CAC-registered organization dedicated to creating opportunities and empowering individuals to achieve their full potential.
          </p>

          <p className="text-muted leading-relaxed mb-4">
            Driven by a passion for service, community development, and human empowerment, she established Liftaura Initiative Concept with a vision to bridge the gap between potential and opportunity. She believes that many talented and hardworking individuals only need the right support, guidance, and resources to transform their lives and make meaningful contributions to society.
          </p>

          <p className="text-muted leading-relaxed">
            With a background in healthcare and a strong commitment to helping others, Chimkwanum is focused on building sustainable programs that promote education, career advancement, entrepreneurship, and community impact. Through Liftaura Initiative Concept, she hopes to inspire hope, create opportunities, and help individuals turn their aspirations into reality.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
