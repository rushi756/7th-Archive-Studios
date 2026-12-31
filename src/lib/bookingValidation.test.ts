import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isStrictlyFutureIsoDate,
  getOptionalFormatHints,
  hasIncompleteOptionalDetails,
  buildCallSummaryText,
  buildMailtoHref,
  type CallBookingValues,
} from './bookingValidation';

function makeEmptyValues(): CallBookingValues {
  return {
    fullName: '',
    email: '',
    phone: '',
    communicationMethod: '',
    enquiryCategory: '',
    purpose: '',
    preferredDate: '',
    preferredTimeSlot: '',
    durationMinutes: null,
    timezone: '',
  };
}

function makeFilledValues(): CallBookingValues {
  return {
    fullName: 'Kabir Mehta',
    email: 'kabir@example.com',
    phone: '+91 9876543210',
    communicationMethod: 'Email',
    enquiryCategory: 'Custom Request',
    purpose: 'Discuss upcoming product launch visuals',
    preferredDate: '2027-03-15',
    preferredTimeSlot: '11:30 AM',
    durationMinutes: 30,
    timezone: 'Asia/Kolkata',
  };
}

test('all booking fields are optional and empty submissions produce zero hints', () => {
  const empty = makeEmptyValues();
  const hints = getOptionalFormatHints(empty, new Date(2026, 11, 20));
  assert.deepEqual(hints, {});
  assert.equal(hasIncompleteOptionalDetails(empty), true);

  const summary = buildCallSummaryText(empty);
  assert.match(summary, /YOUR DETAILS:/);
  assert.match(summary, /MEETING PURPOSE:/);
  assert.match(summary, /SCHEDULE MEETING:/);
  assert.doesNotMatch(summary, /PROJECT DETAILS:/i);
  assert.doesNotMatch(summary, /MESSAGE:/i);
  assert.doesNotMatch(summary, /REVIEW/i);
  assert.doesNotMatch(summary, /ANSHUL BOT/i);
  assert.match(summary, /Pending Confirmation/);
  assert.match(summary, /Not provided/);
  assert.match(summary, /Flexible \/ Not selected/);
});

test('non-blocking format hints flag malformed email and past dates only when filled', () => {
  const refNow = new Date(2026, 11, 20);
  assert.equal(isStrictlyFutureIsoDate('2026-12-19', refNow), false);
  assert.equal(isStrictlyFutureIsoDate('2026-12-20', refNow), false);
  assert.equal(isStrictlyFutureIsoDate('2026-12-21', refNow), true);

  const values = makeFilledValues();
  values.email = 'not-an-email';
  values.preferredDate = '2026-12-20';
  const hints = getOptionalFormatHints(values, refNow);
  assert.ok(hints.email);
  assert.ok(hints.preferredDate);

  const valid = makeFilledValues();
  assert.deepEqual(getOptionalFormatHints(valid, refNow), {});
  assert.equal(hasIncompleteOptionalDetails(valid), false);
});

test('prepared summary includes filled fields and mailto builder encodes subject and body', () => {
  const valid = makeFilledValues();
  const summary = buildCallSummaryText(valid);
  assert.match(summary, /Kabir Mehta/);
  assert.match(summary, /kabir@example\.com/);
  assert.match(summary, /Custom Request/);
  assert.match(summary, /Discuss upcoming product launch visuals/);
  assert.match(summary, /11:30 AM/);
  assert.match(summary, /30 minutes/);
  assert.match(summary, /Asia\/Kolkata/);

  const href = buildMailtoHref('Call Request', summary);
  assert.ok(href && href.startsWith('mailto:'));
});
