import Image from "next/image";

type PlotFigureProps = {
  /** Base path without "-light.svg" / "-dark.svg", e.g. "/images/blog/x/plot". */
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

const cornerClass = "pointer-events-none absolute size-2 border-pencil";

/**
 * A chart on the drawing sheet. Charts are exported twice, once per theme,
 * because an <img> cannot read the site's color tokens. `dark:` follows the
 * same rule as the tokens (manual theme first, else the system setting).
 */
export function PlotFigure({
  src,
  alt,
  width,
  height,
  caption,
}: PlotFigureProps) {
  const shared = { width, height, unoptimized: true };

  return (
    <figure className="relative my-8 border border-line p-3">
      <span
        aria-hidden="true"
        className={`${cornerClass} -top-px -left-px border-t border-l`}
      />
      <span
        aria-hidden="true"
        className={`${cornerClass} -top-px -right-px border-t border-r`}
      />
      <span
        aria-hidden="true"
        className={`${cornerClass} -bottom-px -left-px border-b border-l`}
      />
      <span
        aria-hidden="true"
        className={`${cornerClass} -right-px -bottom-px border-r border-b`}
      />
      <Image
        {...shared}
        alt={alt}
        src={`${src}-light.svg`}
        className="block h-auto w-full dark:hidden"
      />
      <Image
        {...shared}
        alt={alt}
        src={`${src}-dark.svg`}
        className="hidden h-auto w-full dark:block"
      />
      {caption && (
        <figcaption className="mt-3 border-t border-line pt-2 font-mono text-xs tracking-wider text-pencil">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
