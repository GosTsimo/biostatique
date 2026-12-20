import test from 'node:test'; import assert from 'node:assert'
import * as P from './proba.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`)
test('moteurs',()=>{close(P.binomPmf(5,.6,3),0.3456);close(P.geomPmf(.25,1),.25);close(P.hyperPmf(5,2,2,2),.1);close(P.poissonPmf(2,0),Math.exp(-2));close(P.uniformP(0,10,2,4),.2);close(P.mean([0,1,2,3,4]),2);close(P.median([0,1,2,3,4]),2);close(P.variance([0,1,2,3,4]),2);close(P.bayes(.01,.99,.05),0.0099/(0.0099+0.0495));let s=0;for(let k=0;k<=10;k++)s+=P.binomPmf(10,.5,k);close(s,1)})
