import { describe, expect, it } from "vitest";
import { kindFromPhoto } from "@/lib/photo/kindFromPhoto";

describe("the photo's pixels overrule a clearly wrong garment kind (Terminal 1)", () => {
  it("opens a sleeved 'dress' that ends on the upper thigh as a tee (the long gingham tee)", () => {
    expect(kindFromPhoto("dress", { rung: "hipJoint", share: 0.6 }, 1.85)).toBe("tee");
  });

  it("keeps a sleeveless dress, a dress below mid-thigh and a reading with nothing measured", () => {
    expect(kindFromPhoto("dress", { rung: "hipJoint", share: 0.5 }, 0.3)).toBe("dress");
    expect(kindFromPhoto("dress", { rung: "hipJoint", share: 0.8 }, 1.5)).toBe("dress");
    expect(kindFromPhoto("dress", null, 1.5)).toBe("dress");
    expect(kindFromPhoto("dress", { rung: "hipJoint", share: 0.3 }, null)).toBe("dress");
  });

  it("opens a bare-armed 'tee' reaching the knee as a dress, and leaves real tees, skirts and trousers alone", () => {
    expect(kindFromPhoto("tee", { rung: "knee", share: 0.1 }, 0.2)).toBe("dress");
    expect(kindFromPhoto("tee", { rung: "hipJoint", share: 0.4 }, 0.2)).toBe("tee");
    expect(kindFromPhoto("tee", { rung: "hipJoint", share: 0.62 }, 1.1)).toBe("tee");
    expect(kindFromPhoto("skirt", { rung: "hipJoint", share: 0.3 }, 1.5)).toBe("skirt");
    expect(kindFromPhoto("pants", { rung: "ankle", share: 1 }, null)).toBe("pants");
  });
});
