import assert from 'node:assert/strict';
import test from 'node:test';
import {wireSnapshot,mergeShared} from '../lan/state.mjs';
test('identical shared progress does not rebuild the game or send private notes',()=>{
 const local={started:true,solved:1,seen:['letter'],asked:['pruett#evening'],hints:[1,0,0],attempts:[1],location:'hall',notes:'private'};
 assert.deepEqual(mergeShared(local,wireSnapshot(local),3),local);
 assert(!JSON.stringify(wireSnapshot(local)).includes('private'));
 const changed=mergeShared(local,{solved:4,clues:['map'],items:[],hints:{0:0,1:2}},3);
 assert.equal(changed.solved,5);
 assert.deepEqual(changed.hints,[1,2,0]);
 assert.deepEqual(changed.seen,['letter','map']);
});
