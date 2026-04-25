export function toKebabCase(type: string) {
  return type.toLowerCase().replace(/_/g, "-");
}
