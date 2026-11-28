import test from 'node:test';
import assert from 'node:assert/strict';
import { ticketState, currentTicketState, performanceSlots } from '../src/lib/tickets.ts';

const url = 'https://www.entase.com/book?eid=event-1';
const openFields = {
  entase_status: '1', entase_event_id: 'event-1', is_sold_out: '0',
  is_box_office_only: false, ticket_link: url,
};
const event = { id: 1, title: 'Представление', date: '2026-11-29', time: '11:00' };

test('online action needs open status, explicit flags and checkout for the same Entase event', () => {
  assert.deepEqual(ticketState(openFields), {kind:'online',url});
  for (const patch of [
    {entase_status: undefined}, {entase_status: '0'}, {entase_event_id: undefined},
    {entase_event_id: 'other-id'}, {is_sold_out: null},
    {ticket_link:'https://entase.com.example.org/book?eid=event-1'},
    {ticket_link:'https://entase.com/book?eid=event-1&eid=other-id'},
    {ticket_link:'http://entase.com/book?eid=event-1'},
    {ticket_link:'https://entase.com/other?eid=event-1'},
  ]) assert.equal(ticketState({...openFields,...patch}).kind,'unknown');
});

test('closed, cancelled, rescheduled and finished statuses suppress online sales', () => {
  for (const [status, expected] of [[2,'closed'],[3,'past'],[4,'cancelled'],[5,'rescheduling']]) {
    assert.equal(ticketState({...openFields,entase_status:status}).kind,expected);
  }
  assert.equal(ticketState({...openFields,is_sold_out:'1'}).kind,'sold');
  assert.equal(ticketState({...openFields,is_box_office_only:true}).kind,'office');
  assert.equal(ticketState({...openFields,entase_status:4,is_sold_out:true}).kind,'cancelled');
});

test('each Sofia slot expires independently at its start time', () => {
  const now = new Date('2026-11-29T10:00:00Z');
  const slots = performanceSlots(event, {...openFields,event_extra_time:'12:30'}, now);
  assert.deepEqual(slots.map(slot => [slot.time, slot.ticket.kind]), [['11:00','past'], ['12:30','unknown']]);
  assert.equal(currentTicketState(ticketState(openFields), event.date, event.time, new Date('2026-11-29T09:00:00Z')).kind,'past');
  assert.equal(currentTicketState({kind:'online',url}, event.date, null, now).kind,'unknown');
});

test('duplicate or invalid extras do not create a second card, and valid extras need their own offer', () => {
  for (const extra of ['11:00:00','12:30:70','29:10','invalid',null]) {
    assert.equal(performanceSlots(event,{...openFields,event_extra_time:extra}).length,1);
  }
  const now = new Date('2026-11-29T08:00:00Z');
  assert.deepEqual(performanceSlots({...event,time:null},{...openFields,event_extra_time:'12:30'},now)
    .map(slot => [slot.time,slot.ticket.kind]),[['12:30','unknown']]);
  const cancelled = performanceSlots(event,{...openFields,event_extra_time:'12:30',entase_status:4},now);
  assert.ok(cancelled.every(slot => slot.ticket.kind === 'cancelled'));
});
