import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "neon-btn inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-sm hover:shadow-md",
        workspace:
          "bg-[#22D3EE] text-[#0b090b] border border-[#22D3EE] hover:shadow-[0_0_22px_rgba(34,211,238,0.5)]",
        settings:
          "bg-[#A78BFA] text-[#0b090b] border border-[#A78BFA] hover:shadow-[0_0_22px_rgba(167,139,250,0.5)]",
        upload:
          "bg-[#38BDF8] text-[#0b090b] border border-[#38BDF8] hover:shadow-[0_0_22px_rgba(56,189,248,0.5)]",
        ask:
          "bg-[#34D399] text-[#0b090b] border border-[#34D399] hover:shadow-[0_0_22px_rgba(52,211,153,0.5)]",
        download:
          "bg-[#FBBF24] text-[#0b090b] border border-[#FBBF24] hover:shadow-[0_0_22px_rgba(251,191,36,0.5)]",
        destructive:
          "bg-[#FB7185] text-[#0b090b] border border-[#FB7185] hover:shadow-[0_0_22px_rgba(251,113,133,0.5)]",
        outline:
          "border-2 border-border bg-surface text-text-primary hover:bg-surface-elevated hover:border-[#22D3EE]",
        ghost:
          "text-text-secondary hover:bg-surface-elevated hover:text-text-primary",
        link: "text-accent underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-11 px-5 text-base rounded-2xl",
        default: "h-[52px] px-6 text-base sm:text-[17px] rounded-full",
        lg: "h-[58px] px-8 text-lg rounded-full",
        square: "h-[52px] px-6 text-base sm:text-[17px] rounded-2xl",
        icon: "h-[52px] w-[52px] rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
