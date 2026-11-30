import { Laptop, Tv, Smartphone, TabletSmartphone, Speaker, Gamepad2, Boxes, HelpCircle, type LucideIcon } from "lucide-react";

// Equipamentos têm oito ícones definidos em triageConfig. O namespace inteiro
// impede tree-shaking e fazia o visitante baixar toda a biblioteca de ícones.
const EQUIPMENT_ICONS: Record<string, LucideIcon> = {
  Laptop,
  Tv,
  Smartphone,
  TabletSmartphone,
  Speaker,
  Gamepad2,
  Boxes,
  HelpCircle,
};

export function resolveEquipmentIcon(name: string): LucideIcon {
  return Object.prototype.hasOwnProperty.call(EQUIPMENT_ICONS, name)
    ? EQUIPMENT_ICONS[name]
    : HelpCircle;
}
