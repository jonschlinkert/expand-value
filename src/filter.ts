import { isValid } from '~/utils';

export const createFilter = (node, options, awaitValues = false) => {
  let start = 0;
  let end;
  let match;

  if (node.type === 'selector') {
    const { key, value, modifier } = node.selector;
    const compare = actual => {
      if (modifier === '^') {
        return typeof actual === 'string' && actual.startsWith(value);
      }

      if (modifier === '$') {
        return typeof actual === 'string' && actual.endsWith(value);
      }

      if (modifier === '*') {
        return typeof actual === 'string' && actual.includes(value);
      }

      return actual === value;
    };

    match = item => {
      if (item == null || !isValid(key, item, options)) {
        return false;
      }

      const actual = item[key];
      if (awaitValues && typeof actual?.then === 'function') {
        return Promise.resolve(actual).then(compare);
      }

      return compare(actual);
    };
  } else if (node.type === 'bracket') {
    const inner = node.nodes.slice(1, -1);
    const wildcard = inner.length === 1 && inner[0].type === 'wildcard';
    const range = inner.length === 3
      && inner[1].type === 'range'
      && ['integer', 'number'].includes(inner[0].type)
      && ['integer', 'number'].includes(inner[2].type);

    if (range) {
      start = Number(inner[0].value);
      end = Number(inner[2].value);
    } else if (!wildcard) {
      return;
    }
  } else {
    return;
  }

  return value => {
    if (value == null || (end === undefined && !Array.isArray(value))) {
      return;
    }

    const last = end ?? value.length - 1;
    const selected = Array(match ? 0 : Math.max(0, last - start + 1));
    const target = Object(value);

    function * indices() {
      for (let index = start; index <= last; index++) {
        if (index in target) {
          yield index;
        }
      }
    }

    const collect = (item, index, matches) => {
      if (matches === true) {
        selected[match ? selected.length : index - start] = item;
      }
    };

    return { indices: indices(), selected, matches: match ?? (() => true), collect };
  };
};
