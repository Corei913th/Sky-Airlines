import { UnprocessableEntityException } from '@nestjs/common';
import type { OfferPassengerSlot } from '../../../flights/domain/offer-detail';
import type { Traveller } from '../../domain/booking';
import { assignTravellers } from '../assign-travellers';

const adult: OfferPassengerSlot = { id: 'slot_adult', type: 'adult', age: null };
const child = (id: string, age: number): OfferPassengerSlot => ({ id, type: 'child', age });
const infant = (id: string): OfferPassengerSlot => ({ id, type: 'infant_without_seat', age: 1 });

// Departure on 2030-06-01.
const person = (firstName: string, dateOfBirth: string): Traveller => ({
  firstName,
  lastName: 'Test',
  dateOfBirth,
  gender: 'FEMALE',
  title: 'MS',
});
const DEPARTURE = '2030-06-01';
const assign = (slots: OfferPassengerSlot[], travellers: Traveller[]) =>
  assignTravellers(slots, travellers, DEPARTURE).map((a) => [a.slot.id, a.traveller.firstName]);

describe('assignTravellers', () => {
  it('fills one adult slot with one adult', () => {
    expect(assign([adult], [person('Ada', '1990-12-31')])).toEqual([['slot_adult', 'Ada']]);
  });

  it('pairs adults, children and infants whatever the order they are given in', () => {
    const slots = [infant('s_baby'), adult, child('s_kid', 7)];
    const travellers = [
      person('Baby', '2029-03-01'),
      person('Kid', '2022-08-15'),
      person('Mum', '1985-01-01'),
    ];

    expect(assign(slots, travellers)).toEqual([
      ['slot_adult', 'Mum'],
      ['s_kid', 'Kid'],
      ['s_baby', 'Baby'],
    ]);
  });

  it('keeps adults in the order they were typed, so each keeps the seat chosen for them', () => {
    const second: OfferPassengerSlot = { id: 'slot_2', type: 'adult', age: null };

    expect(
      assign([adult, second], [person('Young', '2000-01-01'), person('Old', '1970-01-01')]),
    ).toEqual([
      ['slot_adult', 'Young'],
      ['slot_2', 'Old'],
    ]);
  });

  it('counts the age on the departure date: a birthday the day after does not count yet', () => {
    // Born 2023-06-02, the child turns 7 on 2030-06-02: still 6 on the departure date.
    expect(assign([child('s_kid', 6)], [person('Kid', '2023-06-02')])).toEqual([['s_kid', 'Kid']]);
    expect(() => assign([child('s_kid', 7)], [person('Kid', '2023-06-02')])).toThrow(
      UnprocessableEntityException,
    );
  });

  it('accepts a traveller who turns 18 exactly on the departure date as an adult', () => {
    expect(assign([adult], [person('Eve', '2012-06-01')])).toEqual([['slot_adult', 'Eve']]);
  });

  it.each([
    ['a minor in an adult slot', [adult], [person('Kid', '2020-01-01')]],
    ['an adult in a child slot', [child('s_kid', 7)], [person('Ada', '1990-01-01')]],
    ['a child of another age', [child('s_kid', 7)], [person('Kid', '2019-01-01')]],
    ['fewer travellers than slots', [adult, adult], [person('Ada', '1990-01-01')]],
    [
      'more travellers than slots',
      [adult],
      [person('Ada', '1990-01-01'), person('Bob', '1990-01-01')],
    ],
  ])('rejects %s', (_name, slots, travellers) => {
    expect(() => assign(slots, travellers)).toThrow(UnprocessableEntityException);
  });

  it('says what the offer expects', () => {
    expect(() => assign([adult, child('s_kid', 7)], [person('Ada', '1990-01-01')])).toThrow(
      'expected 1 adult(s) and children aged [7] on 2030-06-01',
    );
  });
});
