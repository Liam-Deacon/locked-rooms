// Session transport deliberately excludes free-form notes, identity and position.
export function wireSnapshot(play){
 return {
  solved:play.solved,
  clues:[...new Set(play.seen??[])].slice(0,96),
  items:[...new Set(play.asked??[])].slice(0,96),
  hints:Object.fromEntries((play.hints??[]).map((n,i)=>[i,n]).filter(([,n])=>Number.isInteger(n)&&n>0&&n<=3)),
 };
}
export function mergeShared(local,incoming,puzzleCount=local.hints?.length??0){
 const joined=(a,b)=>[...new Set([...(a??[]),...(Array.isArray(b)?b:[])])];
 const hints=Array.from({length:puzzleCount},(_,i)=>Math.max(local.hints?.[i]??0,incoming.hints?.[i]??0));
 return {...local,started:true,solved:(local.solved|incoming.solved),hints,
  seen:joined(local.seen,incoming.clues),asked:joined(local.asked,incoming.items)};
}
