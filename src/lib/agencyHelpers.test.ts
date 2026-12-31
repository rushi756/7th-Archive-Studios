import test from "node:test";
import assert from "node:assert/strict";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";
import { PORTFOLIO_CONFIG, CONTENT_CREATION_CASE_STUDY } from "@/src/data/portfolioData";
import {
  buildServiceRequestSummaryText,
  filterCaseStudies,
  getAvailabilityMeta,
  getServiceBookingFormatHints,
  type ServiceBookingValues,
} from "@/src/lib/agencyHelpers";

test("agencyConfig exposes only approved contact channels and valid availability state", () => {
  assert.equal(AGENCY_CONFIG.name, "7TH ARCHIVE STUDIOS");
  assert.equal(AGENCY_CONFIG.greeting, "HELLO, WELCOME");
  assert.ok(["Open for Enquiries", "Limited Availability", "Currently Unavailable"].includes(AGENCY_CONFIG.availability.status));
  const meta = getAvailabilityMeta(AGENCY_CONFIG.availability.status);
  assert.ok(meta.dotColor);
  assert.equal(PORTFOLIO_CONFIG.contact.otherLinks.length, 1);
  assert.equal(PORTFOLIO_CONFIG.contact.otherLinks[0].label, "Instagram");
});

test("filterCaseStudies filters smoothly across exact categories and All Work", () => {
  const allEntries = [
    ...PORTFOLIO_CONFIG.chapters.map((ch) => ({
      id: ch.id,
      category: ch.showcase.category,
    })),
    {
      id: CONTENT_CREATION_CASE_STUDY.id,
      category: CONTENT_CREATION_CASE_STUDY.showcase.category,
    },
  ];

  assert.equal(filterCaseStudies(allEntries, "All Work").length, 6);
  assert.equal(filterCaseStudies(allEntries, "Video Editing").length, 1);
  assert.equal(filterCaseStudies(allEntries, "Reel Editing").length, 1);
  assert.equal(filterCaseStudies(allEntries, "Motion Graphics").length, 1);
  assert.equal(filterCaseStudies(allEntries, "Typography").length, 1);
  assert.equal(filterCaseStudies(allEntries, "Web Design").length, 1);
  assert.equal(filterCaseStudies(allEntries, "Content Creation").length, 1);
});

test("buildServiceRequestSummaryText handles multi-select, custom note, optional phone, and local references", () => {
  const values: ServiceBookingValues = {
    selectedServiceIds: ["reel-editing", "custom-on-demand"],
    projectBrief: "Launch campaign reels with cohesive typography.",
    customRequestNote: "Include bespoke animated end card.",
    fullName: "Meera Nair",
    email: "meera@example.com",
    phone: "",
    referenceFileNames: ["moodboard-01.png", "pace-ref.jpg"],
  };

  assert.deepEqual(getServiceBookingFormatHints(values), {});
  const summary = buildServiceRequestSummaryText(values);
  assert.match(summary, /7TH ARCHIVE STUDIOS — SERVICE ENQUIRY/);
  assert.match(summary, /Reel Editing/);
  assert.match(summary, /Custom \/ On-Demand/);
  assert.match(summary, /Include bespoke animated end card\./);
  assert.match(summary, /moodboard-01\.png/);
  assert.match(summary, /pace-ref\.jpg/);
  assert.doesNotMatch(summary, /\$\d|USD|INR|Pay Now/i);

  const badEmailHints = getServiceBookingFormatHints({ ...values, email: "invalid" });
  assert.ok(badEmailHints.email);
});

test("closingSphereTiles cover all seven work categories with valid book stage indices", () => {
  const tiles = PORTFOLIO_CONFIG.closingSphereTiles;
  assert.ok(tiles.length >= 7);
  const categories = new Set(tiles.map((t) => t.category));
  for (const required of [
    "Video Editing",
    "Reel Editing",
    "Motion Graphics",
    "Typography",
    "Web Designing",
    "Content Creation",
    "Social Media Work",
  ]) {
    assert.ok(categories.has(required), `Missing sphere category: ${required}`);
  }
  for (const tile of tiles) {
    assert.ok(tile.image.startsWith("/assets/images/"));
    if (typeof tile.stageIndex === "number") {
      assert.ok(tile.stageIndex >= 3 && tile.stageIndex <= 8, `Unexpected stageIndex ${tile.stageIndex} for ${tile.id}`);
    }
  }
  assert.equal(AGENCY_CONFIG.closingSphere.heading, "LET'S BUILD SOMETHING CREATIVE.");
  assert.equal(AGENCY_CONFIG.closingSphere.primaryCta, "BOOK A SERVICE");
  assert.equal(AGENCY_CONFIG.closingSphere.secondaryCta, "BOOK A MEET");
});

