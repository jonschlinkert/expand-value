import assert from 'node:assert/strict';
import expand from '~/async/expand';

describe('selectors', () => {
  describe('[name="foo"]', () => {
    const users = [
      { name: 'Mary', value: 'notifications' },
      { name: 'Maryann', value: 'email' },
      { name: 'Mary', value: 'reminders' }
    ];

    it('returns an empty array for an empty collection', async () => {
      const items = [];
      const result = await expand({ items }, 'items[name="foo"]');
      assert.deepEqual(result, []);
    });

    it('compares the entire name with case sensitivity', async () => {
      const items = [{ name: 'Foo' }, { name: 'foo' }, { name: 'foo ' }];
      const result = await expand({ items }, 'items[name="foo"]');
      assert.deepEqual(result, [items[1]]);
    });

    it('preserves duplicate projected values', async () => {
      const items = [{ name: 'foo', id: 0 }, { name: 'foo', id: 0 }];
      const result = await expand({ items }, 'items[name="foo"].id');
      assert.deepEqual(result, [0, 0]);
    });

    it('resolves nested properties after a single match', async () => {
      const items = [{ name: 'foo', profile: { active: false } }];
      const result = await expand({ items }, 'items[name="foo"].profile.active');
      assert.deepEqual(result, [false]);
    });

    it('returns the matching objects in array order', async () => {
      const result = await expand({ users }, 'users[name="Mary"]');
      assert.deepEqual(result, [users[0], users[2]]);
    });

    it('resolves the trailing path on each matching object in array order', async () => {
      const result = await expand({ users }, 'users[name="Mary"].value');
      assert.deepEqual(result, ['notifications', 'reminders']);
    });

    it('returns an empty array when no element matches', async () => {
      const result = await expand({ users }, 'users[name="Alice"]');
      assert.deepEqual(result, []);
    });

    it('awaits each selected property before comparing its value', async () => {
      const jobs = [
        { status: Promise.resolve('queued'), id: 9 },
        { status: Promise.resolve('done'), id: 2 },
        { status: Promise.resolve('queued'), id: 4 }
      ];

      const result = await expand({ jobs }, 'jobs[status="queued"].id');
      assert.deepEqual(result, [9, 4]);
    });
  });

  describe('[name^="foo"]', () => {
    it('skips entries missing the prefix property', async () => {
      const items = [{}, { name: 'food' }];
      const result = await expand({ items }, 'items[name^="foo"]');
      assert.deepEqual(result, [items[1]]);
    });

    it('returns no matches for a prefix longer than every name', async () => {
      const items = [{ name: 'fo' }, { name: '' }];
      const result = await expand({ items }, 'items[name^="foo"]');
      assert.deepEqual(result, []);
    });

    it('selects names starting with the case-sensitive string in array order', async () => {
      const items = [
        { name: Promise.resolve('foobar'), id: 1 },
        { name: Promise.resolve('afoob'), id: 2 },
        { name: Promise.resolve('barfoo'), id: 3 },
        { name: Promise.resolve('foo'), id: 4 },
        { name: Promise.resolve('FOO'), id: 5 }
      ];

      const result = await expand({ items }, 'items[name^="foo"].id');
      assert.deepEqual(result, [1, 4]);
    });
  });

  describe('[name$="foo"]', () => {
    it('matches a suffix containing a literal period', async () => {
      const items = [{ name: 'report.csv' }, { name: 'reportXcsv' }];
      const result = await expand({ items }, 'items[name$=".csv"]');
      assert.deepEqual(result, [items[0]]);
    });

    it('returns no matches when the suffix occurs only at the start', async () => {
      const items = [{ name: 'foobar' }];
      const result = await expand({ items }, 'items[name$="foo"]');
      assert.deepEqual(result, []);
    });

    it('selects names ending with the case-sensitive string in array order', async () => {
      const items = [
        { name: Promise.resolve('foobar'), id: 1 },
        { name: Promise.resolve('afoob'), id: 2 },
        { name: Promise.resolve('barfoo'), id: 3 },
        { name: Promise.resolve('foo'), id: 4 },
        { name: Promise.resolve('FOO'), id: 5 }
      ];

      const result = await expand({ items }, 'items[name$="foo"].id');
      assert.deepEqual(result, [3, 4]);
    });
  });

  describe('[name*="foo"]', () => {
    it('matches a substring containing a space', async () => {
      const items = [{ name: 'north east road' }, { name: 'northeast road' }];
      const result = await expand({ items }, 'items[name*="h e"]');
      assert.deepEqual(result, [items[0]]);
    });

    it('returns one result per item containing repeated occurrences', async () => {
      const items = [{ name: 'foofoo', id: 1 }, { name: 'foofoofoo', id: 2 }];
      const result = await expand({ items }, 'items[name*="foo"].id');
      assert.deepEqual(result, [1, 2]);
    });

    it('returns the matching objects when the selector ends the path', async () => {
      const items = [{ name: 'seafood' }, { name: 'fruit' }, { name: 'food' }];
      const result = await expand({ items }, 'items[name*="foo"]');
      assert.deepEqual(result, [items[0], items[2]]);
    });

    it('returns an empty array when no name contains the substring', async () => {
      const items = [{ name: 'FOOD' }, { name: 'fruit' }];
      const result = await expand({ items }, 'items[name*="foo"]');
      assert.deepEqual(result, []);
    });

    it('selects strings containing the substring in array order', async () => {
      const items = [
        { name: Promise.resolve('afoob'), id: 1 },
        { name: Promise.resolve('FOO'), id: 2 },
        { name: Promise.resolve('foo bar'), id: 3 },
        { name: Promise.resolve(null), id: 4 },
        { name: Promise.resolve('barfoo'), id: 5 }
      ];

      const result = await expand({ items }, 'items[name*="foo"].id');
      assert.deepEqual(result, [1, 3, 5]);
    });
  });
});
