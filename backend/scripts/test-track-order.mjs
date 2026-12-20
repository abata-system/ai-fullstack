import test from 'node:test';
import assert from 'node:assert/strict';
import { maskAddress, maskCustomerName, maskPhone } from '../src/utils/mappers.js';

test('maskCustomerName hides full surname while staying recognizable', () => {
    assert.equal(maskCustomerName('Budi Santoso'), 'Budi S***');
    assert.equal(maskCustomerName('Mariposa'), 'Mar***');
    assert.equal(maskCustomerName('Ai'), 'A*');
    assert.equal(maskCustomerName(''), '-');
});

test('maskPhone hides middle digits of phone number', () => {
    assert.equal(maskPhone('081234567890'), '0812****890');
    assert.equal(maskPhone('12345'), '***');
    assert.equal(maskPhone(''), '-');
});

test('maskAddress hides house number and detailed tail', () => {
    assert.equal(maskAddress('Jl. Melati No. 10, Surabaya'), 'Jl. Melati ***');
    assert.equal(maskAddress('Surabaya'), 'Surabaya ***');
    assert.equal(maskAddress(''), '');
});
