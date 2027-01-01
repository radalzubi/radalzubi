// 1200 x 630 link preview. Reuse the home diagram, street positions and labels.
'use strict';
const sharp = require('sharp');
const fs = require('node:fs');
const {model} = require('./city.cjs');
const html = fs.readFileSync('docs/index.html', 'utf8');
const overlay = html.match(/<svg aria-hidden="true" viewBox="0 0 896 580">([\s\S]*?)<\/svg>/)[1];
const streets = model().replace(/^<svg[^>]+>/,'').replace(/<\/svg>$/,'');
const graphic = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
<style>
text{fill:#101d29;font-family:Arial,Helvetica,sans-serif;font-weight:bold}
.route path{fill:none;stroke-linejoin:round;stroke-linecap:round;stroke:white;stroke-width:15}
.route path+path{stroke:#253c53;stroke-width:7;stroke-dasharray:8 10}
.gold path+path{stroke:#d93a0b;stroke-width:9;stroke-dasharray:none}
.flag path,.pickup path{stroke:#101d29;stroke-width:4}
.flag circle,.flag rect{stroke:white;stroke-width:3;fill:#253c53}
.gold circle,.gold rect{fill:#d93a0b}
.gold path:first-of-type{stroke:#d93a0b}
.route.gold path:first-child{stroke:white}
.pickup rect,.pickup circle{fill:#f8f8f4;stroke:#101d29;stroke-width:3}
.flag text,.pickup text{text-anchor:middle;font-size:27px}
.flag text{fill:#fff}
</style>
<rect width="1200" height="630" fill="#f8f8f4"/>
<path d="M55 83h40" stroke="#ef481d" stroke-width="5"/>
<text x="110" y="90" font-size="22" letter-spacing="2">SOFTWARE ENGINEER</text>
<g font-size="126" letter-spacing="-5">
<text x="45" y="267">Rad</text>
<text x="45" y="381">AlZubi<tspan style="fill:#ef481d">.</tspan></text></g>
<g transform="translate(418 2) scale(.886)">${streets}${overlay}</g>
<path d="M54 515H1146" stroke="#a2abb0" stroke-width="2"/>
<text x="54" y="580" font-size="32" letter-spacing="-.8">Ride dispatch   ·   Purchasing software   ·   AI tutoring</text>
<text x="1146" y="580" font-size="24" text-anchor="end" style="fill:#b52e0a">View projects ↗</text>
</svg>`;
sharp(Buffer.from(graphic)).png({compressionLevel:9}).toBuffer().then(data=>process.stdout.write(data));
