import { describe, expect, it } from "vitest";
import { Laptop, Tv, Smartphone, TabletSmartphone, Speaker, Gamepad2, Boxes, HelpCircle } from "lucide-react";
import { EQUIPMENTS } from "@/lib/funnel/triageConfig";
import { resolveEquipmentIcon } from "@/components/funnel/equipmentIcons";

describe("equipment icons", () => {
  it("preserves every icon in the canonical equipment catalog", () => {
    const expected = { Laptop, Tv, Smartphone, TabletSmartphone, Speaker, Gamepad2, Boxes, HelpCircle };
    expect(new Set(EQUIPMENTS.map((item) => item.icon))).toEqual(new Set(Object.keys(expected)));
    for (const item of EQUIPMENTS) {
      expect(resolveEquipmentIcon(item.icon)).toBe(expected[item.icon as keyof typeof expected]);
    }
  });

  it("uses the existing help fallback for an unknown icon", () => {
    expect(resolveEquipmentIcon("unknown")).toBe(HelpCircle);
    expect(resolveEquipmentIcon("constructor")).toBe(HelpCircle);
  });
});
