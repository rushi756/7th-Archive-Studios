import test from "node:test";
import assert from "node:assert/strict";
import {
  buildEnquiriesCsv,
  getDefaultStudioContent,
  getVideoEmbedUrl,
  type EnquirySubmission,
} from "./studioStore";

test("getDefaultStudioContent populates brand, hero, intro, showreel, projects, and sphere tiles", () => {
  const content = getDefaultStudioContent();
  assert.equal(content.brand.wordmark, "7TH ARCHIVE");
  assert.ok(content.showreel.frames.length >= 3);
  assert.ok(content.projects.length >= 6);
  assert.ok(content.sphereTiles.length >= 7);
});

test("getVideoEmbedUrl detects YouTube, Vimeo, direct video, and empty strings", () => {
  assert.equal(getVideoEmbedUrl("").kind, "none");
  assert.deepEqual(getVideoEmbedUrl("https://youtu.be/dQw4w9WgXcQ"), {
    kind: "iframe",
    src: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
  });
  assert.deepEqual(getVideoEmbedUrl("https://vimeo.com/12345678"), {
    kind: "iframe",
    src: "https://player.vimeo.com/video/12345678?autoplay=1",
  });
  assert.deepEqual(getVideoEmbedUrl("https://cdn.example.com/reel.mp4"), {
    kind: "direct",
    src: "https://cdn.example.com/reel.mp4",
  });
});

test("buildEnquiriesCsv escapes commas and quotes cleanly", () => {
  const items: EnquirySubmission[] = [
    {
      id: "ENQ-TEST-1",
      createdAt: "2026-12-31T12:00:00.000Z",
      type: "service",
      status: "new",
      fullName: "Aarav, Shah",
      email: "aarav@example.com",
      phone: "+91 99999 00000",
      adminNotes: 'Follow up "urgent"',
      selectedServices: ["Video Editing", "Reel Editing"],
      projectBrief: "Need 4 launch reels",
    },
  ];
  const csv = buildEnquiriesCsv(items);
  assert.match(csv, /"Aarav, Shah"/);
  assert.match(csv, /"Follow up ""urgent"""/);
  assert.match(csv, /Video Editing; Reel Editing/);
});
