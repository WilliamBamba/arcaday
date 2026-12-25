import { expect, it } from 'vitest';
import { challenge, EPOCH, fresh, restore, storageKey, type CatalogueEntry } from '../src/escape/daily';
import { levels } from '../src/escape/levels';
const catalogue: CatalogueEntry[] = levels.map((level,i)=>({id:String(i),seed:i,difficulty:'easy',level}));
it('UTC rollover is independent of timezone, deterministic and cycles explicitly', () => {
  expect(challenge(EPOCH,catalogue).number).toBe(1);
  expect(challenge(Date.parse('2026-12-24T23:59:59Z'),catalogue).entry.id).toBe('0');
  expect(challenge(Date.parse('2026-12-25T01:00:00+01:00'),catalogue).entry.id).toBe('1');
  expect(challenge(EPOCH+4*86400000,catalogue).entry.id).toBe('0');
  expect(challenge(EPOCH-1,catalogue).entry.id).toBe('3');
});
it('saves a plan with attempts, elapsed time and undo; rejects corrupt or illegal state', () => {
  const level=levels[0]!, p=fresh(level); p.attempts=3; p.elapsedMs=12345;
  p.history=[fresh(level).items]; p.items[0]!.position={col:1,row:4};
  expect(restore(JSON.stringify(p),level)).toEqual(p);
  for (const bad of ['{','null',JSON.stringify({...p,elapsedMs:-1}),JSON.stringify({...p,items:[]}),JSON.stringify({...p,won:true,items:level.items})]) expect(restore(bad,level)).toEqual(fresh(level));
  p.items[0]!.position={col:0,row:1};
  expect(restore(JSON.stringify(p),level)).toEqual(fresh(level));
});
it('daily storage is scoped by day and level; independent sessions never alias', () => {
  expect(storageKey('2026-12-24','a')).not.toBe(storageKey('2026-12-25','a'));
  const a=fresh(levels[0]!), b=fresh(levels[0]!); a.items[0]!.position=null;
  expect(b.items[0]!.position).not.toBeNull();
});
