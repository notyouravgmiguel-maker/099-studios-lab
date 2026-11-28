// shadcn-style class joiner. Swap for clsx + tailwind-merge if you add shadcn components later.
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}
