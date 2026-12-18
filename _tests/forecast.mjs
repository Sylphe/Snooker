import assert from "node:assert/strict";
import {aggregateSuccessRateLogs,successSessions,supportsPrior,betaPosterior,bayesianReliabilityLabel,bayesianActionPolicy} from "../modules/bayesian.js";
import {checkSummary,drillForecasts,renderDrillForecasts,estimateNext} from "../modules/forecast.js";

const now=Date.parse("2026-10-12T12:00:00Z");
const visit=(days,score=7,sessionId="s"+days)=>({
  routineId:"reds",scoring:"success_rate",attempts:10,score,sessionId,
  createdAt:new Date(now-days*86400000).toISOString()
});
const aggregate=logs=>aggregateSuccessRateLogs(logs,{now});
const split=[visit(2,8),visit(2,4)];
assert.deepEqual(aggregate(split),aggregate([{...visit(2,12),attempts:20}]));
assert.equal(aggregate(split).sessions,1);
assert.ok(!supportsPrior(aggregate(split),"skill_family"));
assert.ok(supportsPrior(aggregate([visit(2),visit(1)]),"skill_family"));
assert.ok(!supportsPrior(aggregate([visit(210),visit(211)]),"skill_family"));
assert.equal(aggregate([visit(1,5,null),visit(1,6,null)]).sessions,1);
assert.equal(aggregate([{...visit(0,15),sideMode:"left_right",attemptMode:"per_side"}]).attempts,20);
assert.equal(aggregate([visit(-1),visit(2,11),{...visit(0),createdAt:"invalid"}]).sessions,0);
const aged=aggregate([{...visit(210,80),attempts:100}]);
assert.equal(aged.attempts,0.78125);
assert.equal(aged.lifetimeAttempts,100);
const posterior=betaPosterior(aged.successes,aged.attempts,2,2,aged);
assert.equal(bayesianReliabilityLabel(posterior).level,"low");
assert.equal(bayesianActionPolicy(null,posterior).badge,"Recheck");
assert.equal(aggregate([visit(241)]).lifetimeAttempts,10);
assert.equal(aggregate([visit(241)]).attempts,0);
const old=[visit(220),visit(219),visit(218)];
assert.equal(drillForecasts(old,now)[0].next,null);
assert.equal(drillForecasts([...old,visit(1)],now)[0].next,null);
assert.equal(drillForecasts([...old,visit(1),visit(0)],now)[0].checks.length,1);
const series=[visit(4,4),visit(3,8),visit(2,6),visit(1,9)];
const [drill]=drillForecasts([...series].reverse(),now);
assert.equal(drill.checks.length,2);
assert.equal(drill.checks[0].baseline,0.6);
assert.equal(drill.checks[0].actual,0.6);
assert.equal(drill.checks[0].mean,estimateNext(successSessions(series.slice(0,2),now),Date.parse(series[2].createdAt)).mean);
assert.equal(drillForecasts([...series.slice(0,2),visit(2,0),visit(1,0)],now)[0].checks[0].mean,drill.checks[0].mean);
assert.equal(drillForecasts([visit(4),visit(3),visit(2),visit(1,7,"s3")],now)[0].checks.length,0);
assert.equal(drillForecasts([visit(3),visit(2),visit(2,6,"other")],now)[0].checks.length,0);
assert.equal(drillForecasts([...series,{...visit(1),sessionType:"pressure"},{...visit(2),scoring:"points"}],now).length,2);
assert.equal(checkSummary([{mean:0.75,actual:0.5,baseline:0.5}]).error,0.25);
assert.equal(renderDrillForecasts(series,()=>"<example>",now).includes("<example>"),false);
const many=Array.from({length:15000},(_,i)=>visit(i/24,7,"s"+i));
const [large]=drillForecasts(many,now);
assert.equal(large.attempts,150000);
assert.ok(large.checks.length>14000);
console.log("OK session grouping, age, prior eligibility, pressure separation, replay without lookahead and 15,000 visits");
