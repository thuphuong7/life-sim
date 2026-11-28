#!/usr/bin/env node
// Makes the link that puts pay stubs into the phone app: node tools/pay-link.mjs pay.json
// pay.json = {"at": "<ISO time of this update>", "stubs": [ ...every stub, oldest first... ]}
// Each stub: {id, pay, from, to, emp, h, off, wks:[{wk:"YYYY-MM-DD" (Monday), h}], split:"stub"|"plan", gross, net, file, note}
// The link always carries ALL stubs: the app replaces its list with it when `at` is newer than what it has.
import { readFileSync } from 'node:fs';
const doc = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (!doc.at || !Array.isArray(doc.stubs)) throw new Error('need {at, stubs}');
const b64u = Buffer.from(JSON.stringify(doc), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
console.log(`https://thuphuong7.github.io/life-sim/#pay=${b64u}`);
