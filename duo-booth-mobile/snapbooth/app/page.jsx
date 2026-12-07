import Link from 'next/link';
import Strip from '@/components/Strip';
import { DEFAULTS } from '@/lib/frames';
export default function Home() {
  return (
    <div className="two">
      <section className="hero">
        <h1>Four photos from you. Four from them.</h1>
        <p>Take your half of the strip, send one link, and your partner finishes it from wherever they are. You get a note the moment it is ready.</p>
        <Link className="btn" href="/register">Make our first strip</Link>
      </section>
      <Strip config={{ ...DEFAULTS, caption: 'us ♡' }} shots={[]} date="" />
    </div>
  );
}
