import test from 'node:test';
import assert from 'node:assert/strict';
import { ticketState, currentTicketState } from '../src/lib/tickets.ts';

test('ticket actions require verified flags and an allowed HTTPS Entase host', () => {
  assert.equal(ticketState({is_sold_out: true, is_box_office_only: false, ticket_link:'https://www.entase.com/book'}).kind, 'sold');
  assert.equal(ticketState({is_sold_out:false, is_box_office_only:true}).kind, 'office');
  assert.equal(ticketState({is_sold_out:false, is_box_office_only:false, ticket_link:'https://www.entase.com/book'}).kind, 'online');
  for (const url of ['https://entase.com.example.org/book', 'http://entase.com/book', 'javascript:alert(1)']) assert.equal(ticketState({is_sold_out:false, is_box_office_only:false, ticket_link:url}).kind, 'unknown');
  assert.equal(ticketState({ticket_link:'https://entase.com/book'}).kind, 'unknown');
});
test('last start time and Sofia timezone control expired ticket action', () => {
  const online = {kind:'online', url:'https://entase.com/book'};
  const now = new Date('2026-11-29T10:00:00Z');
  assert.equal(currentTicketState(online, '2026-11-29', '11:00', undefined, now).kind, 'past');
  assert.equal(currentTicketState(online, '2026-11-29', '11:00', '12:30', now).kind, 'online');
  assert.equal(currentTicketState(online, '2026-11-29', null, undefined, now).kind, 'unknown');
});
