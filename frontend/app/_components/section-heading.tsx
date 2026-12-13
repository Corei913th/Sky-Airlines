import { Reveal } from './reveal';

export function SectionHeading({ title, text }: Readonly<{ title: string; text: string }>) {
  return (
    <Reveal>
      <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">{text}</p>
    </Reveal>
  );
}
