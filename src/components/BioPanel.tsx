"use client";

import Image from "next/image";

export function BioPanel() {
  return (
    <div className="flex flex-col items-start gap-5 w-full">
      {/* Screen reader heading */}
      <h1 className="sr-only">
        Hey there, I&apos;m Josephine Onggowarsito, welcome to my world!
      </h1>

      {/* Signature / Name logo */}
      <div className="flex flex-col items-start">
        <Image
          src="/images/design-mode/title.png"
          alt="Josephine Onggowarsito"
          width={480}
          height={113}
          className="h-auto w-[260px] sm:w-[320px] md:w-[380px] invert"
          priority
        />
      </div>

      {/* Bio bullets */}
      <div className="flex flex-col gap-3 text-[14px] leading-[1.55] font-serif text-white/90">
        <BioLine num="01">
          Product Designer (internet decorator) based in{" "}
          <button className="font-semibold underline underline-offset-2 bg-transparent border-0 cursor-pointer text-inherit text-left inline p-0 text-[14px] font-serif">
            Los Angeles*
          </button>
          .
        </BioLine>
        <BioLine num="02">
          Recently at{" "}
          <a
            href="https://x.com/polychain"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline text-white"
          >
            Polychain Capital
          </a>
          , designing web and mobile{" "}
          <a
            href="https://docs.superstack.xyz/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline text-white"
          >
            trading terminals
          </a>
          .
        </BioLine>
        <BioLine num="03">
          Previously built{" "}
          <button className="font-semibold bg-transparent border-0 cursor-pointer text-white inline hover:underline p-0 text-[14px] font-serif">
            Heat
          </button>
          ,{" "}
          <a
            href="https://glance-landing.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline text-white"
          >
            Glance
          </a>{" "}
          and worked in{" "}
          <a
            href="https://intudovc.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline text-white"
          >
            venture capital
          </a>
          , shaping product strategy and brand systems for early-stage startups.
        </BioLine>
        <BioLine num="04">
          Background in{" "}
          <a
            href="https://exploreinnerspace.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline text-white"
          >
            XR
          </a>{" "}
          and{" "}
          <a
            href="https://www.youtube.com/watch?v=abLhUhbXpmA"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline text-white"
          >
            game design
          </a>
          , with a focus on building highly interactive, human-centered worlds.
        </BioLine>
        <BioLine num="05">
          1 of 40 students studying Arts, Technology, and the Business of
          Innovation at{" "}
          <a
            href="https://iovine-young.usc.edu"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:underline text-white"
          >
            USC&apos;s Iovine and Young Academy
          </a>
          .
        </BioLine>
      </div>

      {/* Interests + Philosophy */}
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mt-1">
        <div className="flex flex-col gap-0 text-[10px] font-mono tracking-[0.08em] text-white/30 uppercase whitespace-nowrap leading-[1.9]">
          <span>STORYTELLING + DATA</span>
          <span>FRENCH FRIES + ICE CREAM</span>
          <span>DREAMS + MACHINE LEARNING</span>
          <span>EPISTEMOLOGY + GAME DESIGN</span>
          <span>WATER + CAMERA</span>
          <span>FASHION + AGENTIC AI</span>
          <span>CRYPTO + EXTREME SPORTS</span>
        </div>
        <p className="text-[13px] font-serif italic leading-[1.6] text-white/40 max-w-[260px]">
          I think a lot about how worlds that aren&apos;t meant to meet can
          overlap. And when they do, they open new ways to connect, play, and
          understand. My favorite part of work (and life, really) lives in that
          in-between, where opposites collide and what&apos;s left is what we all
          share: our humanity.
        </p>
      </div>

      {/* Social links */}
      <div className="flex items-center justify-between w-full mt-1">
        <div className="flex items-center gap-2 text-[13px] font-serif">
          <a
            href="mailto:onggowar@usc.edu"
            className="hover:underline underline-offset-2 text-white/70 hover:text-white transition-colors"
          >
            Email
          </a>
          <span className="text-white/20">|</span>
          <a
            href="https://www.linkedin.com/in/josephine-onggowarsito/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline underline-offset-2 text-white/70 hover:text-white transition-colors"
          >
            LinkedIn
          </a>
          <span className="text-white/20">|</span>
          <a
            href="https://x.com/5josephine12"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline underline-offset-2 text-white/70 hover:text-white transition-colors"
          >
            X
          </a>
          <span className="text-white/20">|</span>
          <a
            href="https://www.instagram.com/5josephine12/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline underline-offset-2 text-white/70 hover:text-white transition-colors"
          >
            Instagram
          </a>
        </div>
        <a
          href="https://drive.google.com/file/d/1yHJLvCWkSYJudFD7NjGuHCXkJbxzR-f8/view?usp=sharing"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] font-serif hover:underline underline-offset-2 text-white/70 hover:text-white transition-colors"
        >
          Resume
        </a>
      </div>
    </div>
  );
}

function BioLine({
  num,
  children,
}: {
  num: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <span className="text-[11px] font-mono text-white/30 mt-[3px] shrink-0">
        [{num}]
      </span>
      <p>{children}</p>
    </div>
  );
}
