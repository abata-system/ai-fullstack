import { randomInt } from 'node:crypto';

const wibDayMonth = (date = new Date()) => {
    const p = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: '2-digit',
    }). formatToParts(date);
    return `${p.find((x) => x.type === 'day').value}${p.find((x) => x.type === 'month').value}`;
}

export function generateOrderCode() {
    const rand = String(randomInt(1000000)).padStart(6, '0');
    return `ABT-${wibDayMonth()}-${rand}`;
}