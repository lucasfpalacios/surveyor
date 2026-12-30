/**
 * Pruebas del muestreo (tomas de incremento) y de las abreviaturas de contratos.
 */
import { describe, expect, test } from "@jest/globals";

import { contractAbbreviation } from "../../contractCode";
import { samplingIncrements } from "../sampling";

describe("tomas de incremento", () => {
  test("30.000 t cada 500 t son 60 tomas", () => {
    expect(samplingIncrements(30000, 500)).toBe(60);
  });

  test("30.100 t cada 500 t son 61 tomas (la fracción cuenta)", () => {
    expect(samplingIncrements(30100, 500)).toBe(61);
  });

  test("valores que no sirven se rechazan", () => {
    expect(samplingIncrements(30000, 0)).toBeNull();
    expect(samplingIncrements(30000, -500)).toBeNull();
    expect(samplingIncrements(0, 500)).toBeNull();
    expect(samplingIncrements(-100, 500)).toBeNull();
    expect(samplingIncrements(Number.NaN, 500)).toBeNull();
  });
});

describe("abreviatura de contratos", () => {
  test("con número y sin número", () => {
    expect(contractAbbreviation("ANEC 41")).toBe("A41");
    expect(contractAbbreviation("GAFTA")).toBe("GAF");
    expect(contractAbbreviation("FOSFA")).toBe("FOS");
    expect(contractAbbreviation("OAIC")).toBe("OAI");
  });
});
