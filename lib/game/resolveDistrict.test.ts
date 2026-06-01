import { describe, it, expect } from "vitest";
import { resolveDistrict, type Card, type Color } from "./resolveDistrict";

// index 0 = warna tertinggi = Trump (lihat PRD §4.3)
const RANKING: Color[] = ["yellow", "red", "purple", "green"];

describe("resolveDistrict", () => {
  it("lets the only Trump card win even with a lower value (PRD §4.8)", () => {
    // Trump = yellow. Beast Kuning 2 mengalahkan Hunter Merah 8.
    const hunter: Card = { value: 8, color: "red" };
    const beast: Card = { value: 2, color: "yellow" };
    expect(resolveDistrict(hunter, beast, RANKING)).toBe("beast");
  });

  it("is symmetric: the side holding the only Trump wins", () => {
    const hunter: Card = { value: 2, color: "yellow" };
    const beast: Card = { value: 8, color: "red" };
    expect(resolveDistrict(hunter, beast, RANKING)).toBe("hunter");
  });

  it("when both cards are Trump, the higher value wins", () => {
    const hunter: Card = { value: 3, color: "yellow" };
    const beast: Card = { value: 6, color: "yellow" };
    expect(resolveDistrict(hunter, beast, RANKING)).toBe("beast");
  });

  it("when neither card is Trump, the higher value wins", () => {
    const hunter: Card = { value: 5, color: "red" };
    const beast: Card = { value: 3, color: "green" };
    expect(resolveDistrict(hunter, beast, RANKING)).toBe("hunter");
  });

  it("breaks a non-Trump value tie by color rank (PRD §4.8)", () => {
    // Merah 4 vs Ungu 4 → merah lebih tinggi di ranking → menang.
    const hunter: Card = { value: 4, color: "red" };
    const beast: Card = { value: 4, color: "purple" };
    expect(resolveDistrict(hunter, beast, RANKING)).toBe("hunter");
  });
});
