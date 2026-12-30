/**
 * Pruebas de las iniciales del perfil y de las reglas del nombre.
 */
import { describe, expect, it } from "@jest/globals";

import { checkName, initialsOf, NAME_MAX } from "../profileName";

describe("initialsOf", () => {
  it("usa la primera letra del primer y del último nombre", () => {
    expect(initialsOf("Kevin Pérez")).toBe("KP");
    expect(initialsOf("María José  de la Fuente")).toBe("MF");
  });

  it("con un solo nombre, una letra, sin espacios y en mayúscula", () => {
    expect(initialsOf("  ana ")).toBe("A");
    expect(initialsOf("ángel")).toBe("Á");
  });

  it("sin nombre no hay iniciales", () => {
    expect(initialsOf("")).toBeNull();
    expect(initialsOf("   ")).toBeNull();
    expect(initialsOf(null)).toBeNull();
  });
});

describe("checkName", () => {
  it("quita los espacios de los costados", () => {
    expect(checkName("  Kevin Pérez ")).toEqual({ ok: true, name: "Kevin Pérez" });
  });

  it("rechaza un nombre vacío o solo con espacios", () => {
    expect(checkName("")).toEqual({ ok: false, reason: "empty" });
    expect(checkName("   ")).toEqual({ ok: false, reason: "empty" });
  });

  it("acepta hasta 80 letras y rechaza más", () => {
    expect(checkName("a".repeat(NAME_MAX)).ok).toBe(true);
    expect(checkName("é".repeat(NAME_MAX)).ok).toBe(true);
    expect(checkName("a".repeat(NAME_MAX + 1))).toEqual({ ok: false, reason: "tooLong" });
  });

  it("los espacios de los costados no cuentan para el largo", () => {
    expect(checkName(`  ${"a".repeat(NAME_MAX)}  `).ok).toBe(true);
  });
});
