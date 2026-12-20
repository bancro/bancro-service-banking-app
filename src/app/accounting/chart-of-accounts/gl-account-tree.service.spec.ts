import { GlAccountTreeService } from "./gl-account-tree.service";

describe("GL account hierarchy", () => {
  it("includes roots without parent IDs and never mutates the source records", () => {
    const root = Object.freeze({
      id: 1,
      name: "Cash",
      glCode: "100",
      type: { value: "Asset" },
      usage: { value: "Header" },
    });
    const child = Object.freeze({
      id: 2,
      name: "Branch cash",
      glCode: "101",
      parentId: 1,
      type: { value: "ASSET" },
      usage: { value: "Detail" },
    });
    const source = Object.freeze([child, root]);
    const tree = new GlAccountTreeService().buildGLAccountTree(source);
    expect(tree[0].children[0].children[0].name).toBe("Cash");
    expect(tree[0].children[0].children[0].children[0].name).toBe("Branch cash");
    expect(source[0]).toBe(child);
    expect((root as any).parentId).toBeUndefined();
  });
});
