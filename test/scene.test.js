import test from 'node:test';
import assert from 'node:assert/strict';
import { localTime, sceneAt, sunTimes } from '../src/scene.js';

const montpellier = { latitude: 43.61, longitude: 3.88, timeZone: 'Europe/Paris' };
const montreal = { latitude: 45.5, longitude: -73.57, timeZone: 'America/Toronto' };
const clock = (s) => { const [h, m] = s.split(':').map(Number); return h + m / 60; };
const dayOf = (iso) => localTime(new Date(iso + 'T12:00:00Z'), 'UTC');

// expected times: the astral Python library (NOAA equations), to the nearest minute
for (const [name, place, iso, rise, set] of [
  ['winter', montpellier, '2027-01-15', '8:15', '17:33'],
  ['spring', montpellier, '2027-04-10', '7:11', '20:21'],
  ['summer', montpellier, '2027-07-15', '6:17', '21:24'],
  ['autumn', montpellier, '2027-10-20', '8:05', '18:53'],
  ['day the clocks go forward', montpellier, '2027-03-28', '7:34', '20:06'],
  ['day the clocks go back', montpellier, '2027-10-31', '7:19', '17:37'],
  ['another place, winter', montreal, '2027-01-15', '7:31', '16:37'],
  ['another place, summer', montreal, '2027-07-15', '5:20', '20:40'],
]) {
  test(`sunrise and sunset, ${name}`, () => {
    const sun = sunTimes(dayOf(iso), place);
    for (const [got, want] of [[sun.rise, clock(rise)], [sun.set, clock(set)]]) {
      assert.ok(Math.abs(got - want) * 60 < 5, `${got} is more than 5 minutes from ${want}`);
    }
  });
}

test('local time around both clock changes', () => {
  const at = (iso) => localTime(new Date(iso), 'Europe/Paris');
  assert.deepEqual(at('2027-03-28T00:59:00Z'), { year: 2027, day: 87, hour: 1 + 59 / 60 });
  assert.deepEqual(at('2027-03-28T01:00:00Z'), { year: 2027, day: 87, hour: 3 });
  assert.deepEqual(at('2027-10-31T00:59:00Z'), { year: 2027, day: 304, hour: 2 + 59 / 60 });
  assert.deepEqual(at('2027-10-31T01:00:00Z'), { year: 2027, day: 304, hour: 2 });
});

test('local time at midnight, new year and in a leap year', () => {
  const at = (iso) => localTime(new Date(iso), 'Europe/Paris');
  assert.deepEqual(at('2027-06-30T22:00:00Z'), { year: 2027, day: 182, hour: 0 });
  assert.deepEqual(at('2026-12-31T23:30:00Z'), { year: 2027, day: 1, hour: 0.5 });
  assert.deepEqual(at('2028-12-31T12:00:00Z'), { year: 2028, day: 366, hour: 13 });
});

test('one moving element per season', () => {
  const air = (day, hour) => sceneAt({ year: 2027, day, hour }, montpellier).air;
  assert.equal(air(10, 12), 'snow');
  assert.equal(air(100, 12), 'petals');
  assert.equal(air(196, 12), 'swifts');
  assert.equal(air(196, 23.5), 'fireflies');
  assert.equal(air(293, 12), 'leaves');
});

test('every value is valid at any time of the year', () => {
  for (let day = 1; day <= 366; day += 5) for (let hour = 0; hour < 24; hour += 0.5) {
    const { vars, wall } = sceneAt({ year: 2028, day, hour }, montpellier);
    for (const [name, value] of Object.entries(vars)) {
      assert.match(String(value), /^(#[0-9a-f]{6}|-?[\d.]+(e-\d+)?(px|%)?)$/i, `--${name} on day ${day} at ${hour}`);
    }
    assert.equal(wall, vars.r1);
  }
});
