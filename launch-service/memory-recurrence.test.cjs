'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {occurrence,rule}=require('./memory-recurrence.cjs');
const ts=s=>Date.parse(s),r=(repeat,timeZone='Australia/Hobart',extra={})=>({repeat,timeZone,...extra});
const cases=[
 ['once before','2026-12-17T08:00Z',r('none'),'2026-12-17T07:00Z','2026-12-17T08:00Z'],
 ['once ends','2026-12-17T08:00Z',r('none'),'2026-12-17T08:00Z',null],
 ['daily spring DST preserves local hour','2026-10-02T22:00Z',r('daily'),'2026-10-02T22:00Z','2026-10-03T21:00Z'],
 ['daily spring gap shifts forward','2026-10-02T16:30Z',r('daily'),'2026-10-02T16:30Z','2026-10-03T16:30Z'],
 ['fall overlap selects first occurrence','2027-04-02T15:30Z',r('daily'),'2027-04-02T15:30Z','2027-04-03T15:30Z'],
 ['weekly','2026-12-17T08:00Z',r('weekly'),'2026-12-17T08:00Z','2026-12-24T08:00Z'],
 ['month end clamps','2027-01-31T08:00Z',r('monthly'),'2027-01-31T08:00Z','2027-02-28T08:00Z'],
 ['month anchor restored','2027-01-31T08:00Z',r('monthly'),'2027-02-28T08:00Z','2027-03-31T08:00Z'],
 ['leap anchor','2028-02-29T08:00Z',r('yearly'),'2029-02-28T08:00Z','2030-02-28T08:00Z'],
 ['two week interval','2026-12-17T08:00Z',r('weekly','Australia/Hobart',{interval:2}),'2026-12-17T08:00Z','2026-12-31T08:00Z'],
 ['end inclusive','2026-12-17T08:00Z',r('daily','Australia/Hobart',{endAt:ts('2026-12-18T08:00Z')}),'2026-12-17T08:00Z','2026-12-18T08:00Z'],
 ['end prevents repeat','2026-12-17T08:00Z',r('daily','Australia/Hobart',{endAt:ts('2026-12-18T07:00Z')}),'2026-12-17T08:00Z',null],
 ['long missed interval skips','2026-12-17T08:00Z',r('daily','UTC'),'2036-12-17T08:00Z','2036-12-18T08:00Z']
];
for(const [name,start,config,after,expected] of cases)test(name,()=>assert.equal(occurrence(ts(start),config,ts(after)),expected===null?null:ts(expected)));
test('invalid settings rejected',()=>{assert.throws(()=>rule(r('hourly')));assert.throws(()=>rule(r('daily','Not/AZone')));assert.throws(()=>rule(r('weekly','UTC',{interval:0})));assert.throws(()=>rule(r('none','UTC',{interval:2})));assert.throws(()=>occurrence(ts('2026-12-17T08:00Z'),r('daily','UTC',{endAt:0}),ts('2026-12-17T08:00Z')))});
