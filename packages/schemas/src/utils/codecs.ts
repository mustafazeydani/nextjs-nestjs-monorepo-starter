import z from "zod";

export const stringToBoolCodec = z.codec(
  z.enum(["true", "false"]),
  z.boolean(),
  {
    decode: (value) => value === "true",
    encode: (value) => (value ? "true" : "false"),
  },
);

export const stringToIntCodec = z.codec(
  z.string().regex(/^\d+$/),
  z.number().int(),
  {
    decode: (value) => Number.parseInt(value, 10),
    encode: (value) => value.toString(),
  },
);

export const stringToPortCodec = z.codec(
  z.string().regex(/^\d+$/),
  z.number().int().min(0).max(65535),
  {
    decode: (value) => Number.parseInt(value, 10),
    encode: (value) => value.toString(),
  },
);

export const commaSeparatedNumbersCodec = z.codec(
  z.string(),
  z.array(z.number()),
  {
    decode: (value) =>
      value
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v !== "")
        .map((v) => Number(v))
        .filter((v) => !Number.isNaN(v)),

    encode: (value) => (value.length ? value.join(",") : ""),
  },
);

export const commaSeparatedEnumCodec = <TEnum extends Record<string, string>>(
  enumObject: TEnum,
) =>
  z.codec(z.string(), z.array(z.enum(enumObject)), {
    decode: (value) =>
      value
        .split(",")
        .map((v) => v.trim())
        .filter((v): v is TEnum[keyof TEnum] =>
          Object.values(enumObject).includes(v as TEnum[keyof TEnum]),
        ),

    encode: (value) => (value.length ? value.join(",") : ""),
  });

export const stringEnumCodec = <TEnum extends Record<string, number>>(
  enumObject: TEnum,
) =>
  z.codec(z.string().regex(/^\d+$/), z.enum(enumObject), {
    decode: (value) => {
      const parsed = Number.parseInt(value, 10);

      if (!Object.values(enumObject).includes(parsed)) {
        throw new Error("Invalid enum value");
      }

      return parsed as TEnum[keyof TEnum];
    },

    encode: (value) => value.toString(),
  });
