import assert from 'node:assert/strict';
import { expand } from '~/expand';

describe('selectors', () => {
  describe('[name="foo"]', () => {
    const users = [
      { name: 'Mary', value: 'notifications' },
      { name: 'Maryann', value: 'email' },
      { name: 'Mary', value: 'reminders' }
    ];

    it('returns an empty array for an empty collection', () => {
      const items = [];
      const result = expand({ items }, 'items[name="foo"]');
      assert.deepEqual(result, []);
    });

    it('compares the entire name with case sensitivity', () => {
      const items = [{ name: 'Foo' }, { name: 'foo' }, { name: 'foo ' }];
      const result = expand({ items }, 'items[name="foo"]');
      assert.deepEqual(result, [items[1]]);
    });

    it('preserves duplicate projected values', () => {
      const items = [{ name: 'foo', id: 0 }, { name: 'foo', id: 0 }];
      const result = expand({ items }, 'items[name="foo"].id');
      assert.deepEqual(result, [0, 0]);
    });

    it('resolves nested properties after a single match', () => {
      const items = [{ name: 'foo', profile: { active: false } }];
      const result = expand({ items }, 'items[name="foo"].profile.active');
      assert.deepEqual(result, [false]);
    });

    it('returns the matching objects in array order', () => {
      const result = expand({ users }, 'users[name="Mary"]');
      assert.deepEqual(result, [users[0], users[2]]);
    });

    it('resolves the trailing path on each matching object in array order', () => {
      const result = expand({ users }, 'users[name="Mary"].value');
      assert.deepEqual(result, ['notifications', 'reminders']);
    });

    it('returns an empty array when no element matches', () => {
      const result = expand({ users }, 'users[name="Alice"]');
      assert.deepEqual(result, []);
    });
  });

  describe('[name^="foo"]', () => {
    it('skips entries missing the prefix property', () => {
      const items = [{}, { name: 'food' }];
      const result = expand({ items }, 'items[name^="foo"]');
      assert.deepEqual(result, [items[1]]);
    });

    it('returns no matches for a prefix longer than every name', () => {
      const items = [{ name: 'fo' }, { name: '' }];
      const result = expand({ items }, 'items[name^="foo"]');
      assert.deepEqual(result, []);
    });

    it('selects names starting with the case-sensitive string in array order', () => {
      const items = [
        { name: 'foobar', id: 1 },
        { name: 'afoob', id: 2 },
        { name: 'barfoo', id: 3 },
        { name: 'foo', id: 4 },
        { name: 'FOO', id: 5 }
      ];

      const result = expand({ items }, 'items[name^="foo"].id');
      assert.deepEqual(result, [1, 4]);
    });
  });

  describe('[name$="foo"]', () => {
    it('matches a suffix containing a literal period', () => {
      const items = [{ name: 'report.csv' }, { name: 'reportXcsv' }];
      const result = expand({ items }, 'items[name$=".csv"]');
      assert.deepEqual(result, [items[0]]);
    });

    it('returns no matches when the suffix occurs only at the start', () => {
      const items = [{ name: 'foobar' }];
      const result = expand({ items }, 'items[name$="foo"]');
      assert.deepEqual(result, []);
    });

    it('selects names ending with the case-sensitive string in array order', () => {
      const items = [
        { name: 'foobar', id: 1 },
        { name: 'afoob', id: 2 },
        { name: 'barfoo', id: 3 },
        { name: 'foo', id: 4 },
        { name: 'FOO', id: 5 }
      ];

      const result = expand({ items }, 'items[name$="foo"].id');
      assert.deepEqual(result, [3, 4]);
    });
  });

  describe('[name*="foo"]', () => {
    it('matches a substring containing a space', () => {
      const items = [{ name: 'north east road' }, { name: 'northeast road' }];
      const result = expand({ items }, 'items[name*="h e"]');
      assert.deepEqual(result, [items[0]]);
    });

    it('returns one result per item containing repeated occurrences', () => {
      const items = [{ name: 'foofoo', id: 1 }, { name: 'foofoofoo', id: 2 }];
      const result = expand({ items }, 'items[name*="foo"].id');
      assert.deepEqual(result, [1, 2]);
    });

    it('returns the matching objects when the selector ends the path', () => {
      const items = [{ name: 'seafood' }, { name: 'fruit' }, { name: 'food' }];
      const result = expand({ items }, 'items[name*="foo"]');
      assert.deepEqual(result, [items[0], items[2]]);
    });

    it('returns an empty array when no name contains the substring', () => {
      const items = [{ name: 'FOOD' }, { name: 'fruit' }];
      const result = expand({ items }, 'items[name*="foo"]');
      assert.deepEqual(result, []);
    });

    it('selects strings containing the substring in array order', () => {
      const items = [
        { name: 'afoob', id: 1 },
        { name: 'FOO', id: 2 },
        { name: 'foo bar', id: 3 },
        { name: null, id: 4 },
        { name: 'barfoo', id: 5 }
      ];

      const result = expand({ items }, 'items[name*="foo"].id');
      assert.deepEqual(result, [1, 3, 5]);
    });
  });
});
