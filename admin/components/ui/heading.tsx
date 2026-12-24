export function Heading({ title, description }: Readonly<{ title: string; description: string }>) {
  return (
    <div className="min-w-0">
      <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
      <p className="text-muted-foreground mt-1 text-sm text-pretty">{description}</p>
    </div>
  );
}
