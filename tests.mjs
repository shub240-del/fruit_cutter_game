import test from 'node:test'
import assert from 'node:assert/strict'
import {intersects,round} from './app/play.js'
const a={x:0,y:0,t:0}, b={x:150,y:0,t:40}, target={x:70,y:10,r:20}
test('fast cut between sampled positions',()=>assert.ok(intersects(a,b,target)))
test('miss',()=>assert.ok(!intersects(a,b,{...target,y:40})))
test('stationary finger',()=>assert.ok(!intersects(a,a,{x:0,y:0,r:20})))
test('stale gesture',()=>assert.ok(!intersects(a,{...b,t:600},target)))
test('full round with combo, no duplicate slice and real elapsed time',()=>{
 Object.assign(globalThis,{Image:class{},innerWidth:1000,innerHeight:700,devicePixelRatio:1})
 const ctx=new Proxy({},{get:()=>()=>{}})
 const canvas={getContext:()=>ctx}
 let final,points
 const game=round(canvas,()=>{},p=>points=p,p=>final=p)
 game.frame(0,0)
 game.move(0,780,10);game.move(1000,780,35);game.move(0,780,60)
 game.frame(.02,80)
 assert.equal(points,30)
 game.frame(.1,59990,59.97)
 assert.equal(final,undefined)
 game.frame(.02,60010)
 assert.equal(final,30)
})
