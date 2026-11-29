import expand from '..';

const data = {
  items: [
    { name: 'a', type: 'button' },
    { name: 'b', type: 'input' },
    { name: 'c', type: 'checkbox' },
    { name: 'd', type: 'radio' },
    { name: 'e', type: 'select' }
  ]
};

console.log(expand(data, 'items[type="checkbox"]'));
