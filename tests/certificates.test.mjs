import test from "node:test";
import assert from "node:assert/strict";
import { adjacentCertificate, certificateFields, certificateSheets, swipeStep } from "../lib/certificateDeck.mjs";

test("certificate fields collapse duplicates and keep a category for existing records", () => {
  assert.deepEqual(certificateFields([{ field: "  Digital Marketing " }, { field: "Digital Marketing" },
    { field: "Web Development" }, {}], "Other"), [
    ["digital marketing", "Digital Marketing"], ["web development", "Web Development"], ["other", "Other"],
  ]);
});

test("certificate navigation reverses, wraps, and handles a single document", () => {
  assert.equal(adjacentCertificate(0, -1, 3), 2);
  assert.equal(adjacentCertificate(2, 1, 3), 0);
  assert.equal(adjacentCertificate(0, 1, 1), 0);
});

test("a gesture turns a page on distance or a deliberate flick", () => {
  assert.equal(swipeStep(-120, 0, 560), 1);
  assert.equal(swipeStep(22, 510, 560), -1);
  assert.equal(swipeStep(-10, -510, 560), 0);
  assert.equal(swipeStep(55, 0, 560), 0);
});

test("a certificate and its appendix share one credential", () => {
  const credential = { id: 1, image: "/cover.webp", appendixImage: "/appendix.webp" };
  assert.deepEqual(certificateSheets([credential]).map(({ credential, image, appendix }) => [credential.id, image, appendix]),
    [[1, "/cover.webp", false], [1, "/appendix.webp", true]]);
});
