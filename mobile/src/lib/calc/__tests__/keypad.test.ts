/**
 * Pruebas del teclado: cómo se arma el número tecla por tecla.
 */
import { describe, expect, test } from "@jest/globals";

import { applyKey, type TypingKey } from "../keypad";

const type = (keys: TypingKey[], start = "") => keys.reduce(applyKey, start);

describe("teclado de Calcular", () => {
  test("arma un número con decimales (se guarda con punto)", () => {
    expect(type(["1", "1", "decimal", "5"])).toBe("11.5");
  });

  test("sin ceros adelante y un solo separador decimal", () => {
    expect(type(["0", "0", "7"])).toBe("7");
    expect(type(["decimal", "5", "decimal", "2"])).toBe("0.52");
  });

  test("00 agrega dos ceros, salvo al principio", () => {
    expect(type(["1", "00"])).toBe("100");
    expect(type(["00"])).toBe("0");
  });

  test("borrar y AC", () => {
    expect(type(["1", "2", "back"])).toBe("1");
    expect(type(["1", "2", "clear"])).toBe("");
  });

  test("respeta los límites de largo", () => {
    expect(type(Array(12).fill("9"))).toBe("999999999");
    expect(type(["1", "decimal", "1", "2", "3", "4", "5"])).toBe("1.1234");
  });
});
