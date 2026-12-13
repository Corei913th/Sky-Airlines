import { CommonProps } from "@/types/common.type";
import logoImage from "@/assets/react.svg";
import { cn } from "@/utils/common";

export function Brand(
  props: CommonProps & {
    brandClassNames?: string;
  }
) {
  const { className, brandClassNames } = props;

  return (
    <div
      className={cn("flex gap-2 items-center justify-center w-full", className)}
    >
      <div className="flex aspect-square size-7 items-center justify-center rounded-md overflow-hidden bg-none dark:bg-white text-foreground">
        <img src={logoImage} alt="Myiucsheets" />
      </div>
      <span
        className={cn(
          "w-fit font-extrabold text-xl tracking-tighter text-left leading-none dark:text-foreground text-primary",
          brandClassNames
        )}
      >
        Myiucsheets
        <sup className="ml-1 text-xs font-bold tracking-normal">TM</sup>
      </span>
    </div>
  );
}
