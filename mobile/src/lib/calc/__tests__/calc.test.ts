/**
 * Pruebas de las fórmulas de Calcular, con los ejemplos que usa el perito.
 */
import { describe, expect, test } from "@jest/globals";

import { formatDecimal } from "../../format";
import { dryMatter } from "../dryMatter";
import { kgPerHlToLbPerBu, lbPerBuToKgPerHl } from "../testWeight";
import { convert } from "../units";

describe("tal cual a sustancia seca", () => {
  test("11,5 % con 14 % de humedad da 13,37 %", () => {
    expect(dryMatter(11.5, 14)).toBeCloseTo(13.37, 2);
  });

  test("humedad de 100 % o más no se puede calcular", () => {
    expect(dryMatter(11.5, 100)).toBeNull();
    expect(dryMatter(11.5, 120)).toBeNull();
  });

  test("valores negativos no se aceptan", () => {
    expect(dryMatter(-1, 14)).toBeNull();
    expect(dryMatter(11.5, -2)).toBeNull();
  });
});

describe("peso hectolítrico", () => {
  test("78 kg/hl son 60,60 lb/bushel", () => {
    expect(kgPerHlToLbPerBu(78)).toBeCloseTo(60.6, 2);
  });

  test("60 lb/bushel son 77,23 kg/hl", () => {
    expect(lbPerBuToKgPerHl(60)).toBeCloseTo(77.23, 2);
  });
});

describe("unidades de peso", () => {
  test("1000 bushels de soja son 27,22 t", () => {
    expect(convert(1000, "bu_soja", "t")).toBeCloseTo(27.22, 2);
  });

  test("1 tonelada corta son 0,9072 t", () => {
    expect(convert(1, "short_ton", "t")).toBeCloseTo(0.9072, 4);
  });

  test("1 tonelada larga son 1,016 t", () => {
    expect(convert(1, "long_ton", "t")).toBeCloseTo(1.016, 3);
  });

  test("1 t son 2204,62 lb", () => {
    expect(convert(1, "t", "lb")).toBeCloseTo(2204.62, 2);
  });
});

describe("formato en español", () => {
  test("miles con punto y coma decimal", () => {
    expect(formatDecimal(convert(1, "t", "lb"), { max: 2 })).toBe("2.204,62");
    expect(formatDecimal(13.372, { max: 2, min: 2 })).toBe("13,37");
    expect(formatDecimal(5)).toBe("5");
  });
});
