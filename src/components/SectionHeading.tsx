interface Props {
  eyebrow?: string
  title: string
  description?: string
  id?: string
}

export function SectionHeading({ eyebrow, title, description, id }: Props) {
  return (
    <div id={id} className="mb-7 scroll-mt-24">
      {eyebrow ? (
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.22em] text-ink-500">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-white md:text-[2rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-400 md:text-[15px]">
          {description}
        </p>
      ) : null}
    </div>
  )
}
