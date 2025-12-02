type ClassValue = string | number | false | null | undefined;

export default function clsx(...classes: ClassValue[]) {
  return classes
    .filter((value) => Boolean(value))
    .join(" ");
}
