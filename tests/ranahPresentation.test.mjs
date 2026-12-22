import assert from "node:assert/strict";
import test from "node:test";
import { withRanahPresentation } from "../lib/ranahPresentation.mjs";

const study = { result: "IndoBERTweet recorded 90.61% accuracy; BERTopic classified 12,504 reviews." };
const previous = { slug: "tourism-bi-platform", websiteUrl: "https://portfolio.example", caseStudy: study };
const thesis = { slug: "thesis-project", websiteUrl: "https://www.ranahinsight.web.id/", caseStudy: null };

test("thesis results follow the actual project when its old entry is repurposed", () => {
  const [personal, ranah] = withRanahPresentation([previous, thesis]);
  assert.equal(personal.isRanah, undefined);
  assert.equal(personal.caseStudy, null);
  assert.deepEqual(ranah, { ...thesis, isRanah: true, caseStudy: study,
    category: "system-analysis", categories: ["system-analysis", "web-development"] });
  assert.deepEqual(previous.caseStudy, study);
});

test("results entered on the thesis project take precedence over the legacy study", () => {
  const currentStudy = { result: "Updated results" };
  const [, ranah] = withRanahPresentation([previous, { ...thesis, caseStudy: currentStudy }]);
  assert.deepEqual(ranah.caseStudy, currentStudy);
});

test("the original built-in project works without a demo URL", () => {
  const [ranah] = withRanahPresentation([{ ...previous, websiteUrl: "" }]);
  assert.equal(ranah.isRanah, true);
  assert.deepEqual(ranah.caseStudy, study);
});
