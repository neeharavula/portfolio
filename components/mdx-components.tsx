/* Components available inside case study MDX content */

import type { MDXComponents } from "mdx/types";
import type { CSSProperties, ReactNode } from "react";
import { Children } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import ExpandableImage from "@/components/expandable-image";

type ProjectImageProps = {
  src: string;
  alt: string;
  caption?: string;
  // Optional max width as a CSS value (e.g. "80%") to show the image
  // smaller than the full column, centered
  width?: string;
};

// Click-to-expand, same mechanism as the Play page's grid
const ProjectImage = ({ src, alt, caption, width }: ProjectImageProps) => (
  <figure className="mt-8 mb-8">
    {src ? (
      <div className="mx-auto" style={width ? { maxWidth: width } : undefined}>
        <ExpandableImage src={src} alt={alt} className="w-full h-auto" />
      </div>
    ) : (
      <div className="aspect-video rounded-lg bg-background-code" />
    )}
    {caption && (
      <figcaption className="text-tertiary text-xs mt-sm">
        {caption}
      </figcaption>
    )}
  </figure>
);

type ProjectVideoProps = {
  src: string;
  poster?: string;
  caption?: string;
  title: string;
};

// Inline video with native controls; loads nothing until played
const ProjectVideo = ({ src, poster, caption, title }: ProjectVideoProps) => (
  <figure className="mt-8 mb-8">
    <video
      src={src}
      poster={poster}
      title={title}
      controls
      playsInline
      preload="none"
      className="w-full h-auto rounded-lg bg-background-code"
    />
    {caption && (
      <figcaption className="text-tertiary text-xs mt-sm">{caption}</figcaption>
    )}
  </figure>
);

type ImageRowProps = {
  children: ReactNode;
  caption?: string;
};

// <RowImage> children side by side on wider screens, stacked on mobile.
// (Children rather than an array prop: next-mdx-remote strips JS
// expressions from MDX, so array/object props arrive undefined.)
const ImageRow = ({ children, caption }: ImageRowProps) => (
  <figure className="mt-8 mb-8">
    <div className="flex flex-col gap-md sm:flex-row">{children}</div>
    {caption && (
      <figcaption className="text-tertiary text-xs mt-sm">
        {caption}
      </figcaption>
    )}
  </figure>
);

type RowImageProps = {
  src: string;
  alt: string;
  // Natural pixel size, as strings (MDX can't pass number expressions).
  // Each image's share of the row is proportional to its aspect ratio, so
  // every image in the row renders at the same height.
  width: string;
  height: string;
};

const RowImage = ({ src, alt, width, height }: RowImageProps) => (
  <div
    className="min-w-0 sm:flex-[var(--ratio)_1_0%]"
    style={{ "--ratio": Number(width) / Number(height) } as CSSProperties}
  >
    <ExpandableImage src={src} alt={alt} className="w-full h-auto" />
  </div>
);

// Headline numbers as a row of stat tiles (stacks on mobile).
// <StatRow><Stat value="86%">label text, can include <Ref /></Stat></StatRow>
// `color` sets the tile background (e.g. the project's brand color); text
// turns white on it. Without it, tiles use the theme's gray.
const StatRow = ({ children, color }: { children: ReactNode; color?: string }) => (
  <div
    className={`mt-8 mb-8 grid gap-md sm:grid-cols-2 ${color ? "has-stat-color" : ""}`}
    style={color ? ({ "--stat-color": color } as CSSProperties) : undefined}
  >
    {children}
  </div>
);

const Stat = ({ value, children }: { value: string; children: ReactNode }) => (
  <div className="rounded-lg bg-background-code p-lg in-[.has-stat-color]:bg-(--stat-color) in-[.has-stat-color]:text-white in-[.has-stat-color]:[&_a]:text-white">
    <p className="font-header text-2xl text-header in-[.has-stat-color]:text-white">{value}</p>
    <p className="mt-xs text-tertiary leading-relaxed in-[.has-stat-color]:text-white">{children}</p>
  </div>
);

// Outcome dot chart: one dot per item, grouped by how a classifier did.
// Mistakes use a warm color that passes CVD/contrast checks in both themes,
// and also differ in shape (filled vs ring) so color is never the only cue.
const OUTCOMES = {
  tp: { label: "Correctly flagged", dot: "bg-(--dot-color)" },
  fp: { label: "Flagged by mistake", dot: "bg-[#D9742A]" },
  fn: { label: "Missed", dot: "border-2 border-[#D9742A]" },
  tn: { label: "Correctly not flagged", dot: "bg-background-code" },
} as const;
type Outcome = keyof typeof OUTCOMES;

const Dot = ({ outcome, className = "h-3 w-3" }: { outcome: Outcome; className?: string }) => (
  <span
    title={OUTCOMES[outcome].label}
    className={`block rounded-full ${OUTCOMES[outcome].dot} ${className}`}
  />
);

type OutcomeGridProps = {
  children: ReactNode;
  caption?: string;
  // Color for correct flags, e.g. the project's brand color
  color?: string;
};

const OutcomeGrid = ({ children, caption, color = "#1185FE" }: OutcomeGridProps) => (
  <figure
    className="mt-8 mb-8 space-y-lg"
    style={{ "--dot-color": color } as CSSProperties}
  >
    <div className="flex flex-wrap gap-x-md gap-y-xs text-xs text-tertiary">
      {(Object.keys(OUTCOMES) as Outcome[]).map((o) => (
        <span key={o} className="flex items-center gap-xs">
          <Dot outcome={o} />
          {OUTCOMES[o].label}
        </span>
      ))}
    </div>
    {children}
    {caption && (
      <figcaption className="text-tertiary text-xs">{caption}</figcaption>
    )}
  </figure>
);

type OutcomeSetProps = {
  title: string;
  // Counts as strings (MDX can't pass number expressions)
  truePositives: string;
  falsePositives: string;
  falseNegatives: string;
  trueNegatives: string;
  // Optional headline metrics shown beside the title, as reported (e.g. "83%")
  precision?: string;
  recall?: string;
  accuracy?: string;
};

const OutcomeSet = ({ title, truePositives, falsePositives, falseNegatives, trueNegatives, precision, recall, accuracy }: OutcomeSetProps) => {
  const metrics = [
    ["Precision", precision],
    ["Recall", recall],
    ["Accuracy", accuracy],
  ].filter((m): m is [string, string] => Boolean(m[1]));
  const counts: [Outcome, number][] = [
    ["tp", Number(truePositives)],
    ["fp", Number(falsePositives)],
    ["fn", Number(falseNegatives)],
    ["tn", Number(trueNegatives)],
  ];
  const dots = counts.flatMap(([o, n]) => Array.from({ length: n }, () => o));
  const summary = counts
    .filter(([, n]) => n > 0)
    .map(([o, n]) => `${n} ${OUTCOMES[o].label.toLowerCase()}`)
    .join(", ");
  return (
    <div
      role="img"
      aria-label={`${title}: ${dots.length} accounts. ${summary}.${metrics.map(([k, v]) => ` ${k} ${v}.`).join("")}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-xs">
        <p className="font-navigation text-xs text-primary">
          {title} <span className="text-tertiary">· {dots.length} accounts</span>
        </p>
        {metrics.length > 0 && (
          <dl className="flex gap-md text-xs">
            {metrics.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-xs">
                <dt className="text-tertiary">{k}</dt>
                <dd className="font-medium text-primary">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {/* 20 per row on mobile, 40 on wider screens; dots scale to fill */}
      <div className="mt-sm grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1.5 sm:grid-cols-[repeat(40,minmax(0,1fr))]">
        {dots.map((o, i) => (
          <Dot key={i} outcome={o} className="aspect-square w-full" />
        ))}
      </div>
    </div>
  );
};

type NumberedListProps = {
  children: ReactNode;
  // Badge background, e.g. a project's brand color. Defaults to the same
  // theme-aware gray as the tag pills.
  color?: string;
};

const NumberedList = ({ children, color }: NumberedListProps) => (
  <ol className="mt-md space-y-sm text-primary">
    {Children.map(children, (child, index) => (
      <li key={index} className="flex items-start gap-sm">
        <span
          style={color ? { backgroundColor: color } : undefined}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-navigation text-xs font-semibold ${
            color ? "text-white" : "bg-background-code text-primary"
          }`}
        >
          {index + 1}
        </span>
        {child}
      </li>
    ))}
  </ol>
);

// Wrapped in a div so inline bold/links flow as text instead of each
// becoming its own flex column inside the <li>
const NumberedItem = ({ children }: { children: ReactNode }) => (
  <div className="min-w-0">{children}</div>
);

// Experiment results as a table: question | headline result | what we learned.
// Rows stack into cards on mobile.
// <ExperimentTable><Experiment question="..." result="25/25">details</Experiment></ExperimentTable>
// `color` tints the Result column, e.g. the project's brand color.
const ExperimentTable = ({ children, color }: { children: ReactNode; color?: string }) => (
  <div
    className="mt-8 mb-8 text-primary"
    style={color ? ({ "--result-color": color } as CSSProperties) : undefined}
  >
    <div className="hidden sm:grid grid-cols-[1.1fr_0.6fr_2fr] gap-lg pb-sm font-navigation text-xs uppercase text-tertiary">
      <span>Experiment</span>
      <span>Result</span>
      <span>What we learned</span>
    </div>
    {children}
  </div>
);

type ExperimentProps = {
  question: string;
  result: string;
  children: ReactNode;
};

const Experiment = ({ question, result, children }: ExperimentProps) => (
  <div className="grid gap-xs border-t border-page-divider py-lg sm:grid-cols-[1.1fr_0.6fr_2fr] sm:gap-lg">
    <p className="font-medium">{question}</p>
    <p className="font-medium text-(--result-color,var(--text-primary))">{result}</p>
    <div className="leading-relaxed">{children}</div>
  </div>
);

// Superscript citation marker, e.g. <Ref n="1" />, linking to its <Source>
const Ref = ({ n }: { n: string }) => (
  <sup id={`ref-back-${n}`} className="ml-0.5">
    <a href={`#ref-${n}`} className="text-tertiary hover:text-accent">
      [{n}]
    </a>
  </sup>
);

// Underlined inline link, for when a link should stand out from plain links
const UnderlinedLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="text-tertiary hover:text-accent underline underline-offset-2"
  >
    {children}
  </a>
);

// Citation list at the end of a case study, in caption-style gray text
const Sources = ({ children }: { children: ReactNode }) => (
  <ol className="mt-12 space-y-xs text-tertiary text-xs">{children}</ol>
);

const Source = ({ n, children }: { n: string; children: ReactNode }) => (
  <li id={`ref-${n}`} className="scroll-mt-24">
    <a href={`#ref-back-${n}`} className="hover:text-accent">[{n}]</a>{" "}
    {children}
  </li>
);

type EmbedProps = {
  src: string;
  title: string;
};

const Embed = ({ src, title }: EmbedProps) => (
  <div className="mt-8 mb-8 aspect-video rounded-lg overflow-hidden bg-background-code">
    {src && (
      <iframe
        src={src}
        title={title}
        className="w-full h-full"
        allowFullScreen
      />
    )}
  </div>
);

type LinkButtonProps = {
  href: string;
  label: string;
  // Optional background, e.g. the project's brand color (text turns white)
  color?: string;
};

const LinkButton = ({ href, label, color }: LinkButtonProps) => (
  <div className="mt-8 flex justify-center">
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={color ? { backgroundColor: color } : undefined}
      className={`inline-flex items-center gap-sm rounded-lg px-lg py-sm font-navigation text-xs uppercase hover:opacity-90 ${
        color ? "text-white" : "bg-[#6c92a6] text-background"
      }`}
    >
      {label}
      <ArrowUpRightIcon size={14} weight="bold" />
    </a>
  </div>
);

export const mdxComponents: MDXComponents = {
  h2: (props) => (
    <h2
      className="font-header text-2xl text-header mt-8 first:mt-0"
      {...props}
    />
  ),
  p: (props) => (
    <p className="text-primary mt-md leading-relaxed" {...props} />
  ),
  ul: (props) => (
    <ul className="list-none space-y-sm mt-md text-primary" {...props} />
  ),
  li: (props) => (
    <li
      className="relative pl-lg before:absolute before:left-0 before:content-['•'] before:text-lg before:leading-[1.15]"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="list-decimal list-inside space-y-sm mt-md text-primary"
      {...props}
    />
  ),
  strong: (props) => <strong className="font-medium" {...props} />,
  a: (props) => (
    <a
      className="font-medium text-primary hover:text-accent"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  ),
  code: (props) => (
    <code
      className="bg-background-code rounded px-xs py-0.5 text-xs"
      {...props}
    />
  ),
  pre: (props) => (
    <pre
      className="bg-background-code rounded-lg p-md overflow-x-auto text-xs mt-md"
      {...props}
    />
  ),
  ProjectImage,
  ProjectVideo,
  ImageRow,
  RowImage,
  StatRow,
  Stat,
  OutcomeGrid,
  OutcomeSet,
  Embed,
  NumberedList,
  NumberedItem,
  ExperimentTable,
  Experiment,
  LinkButton,
  Ref,
  UnderlinedLink,
  Sources,
  Source,
};
