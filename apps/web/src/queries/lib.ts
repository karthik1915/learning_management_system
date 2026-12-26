export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export function toQueryParams(
  params: QueryParams = {},
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => [key, String(value).trim()])
      .filter(([, value]) => value !== ""),
  );
}
