// Lay out type as outlines so the share image uses the same fonts on every host.
const sharp = require('sharp');
const fontkit = require('fontkit');
const dm = fontkit.openSync('docs/type/sans.woff2');
const serif = fontkit.openSync('docs/type/serif.woff2');

function set(font, text, x, y, size, space=0) {
  const scale = size/font.unitsPerEm;
  const {glyphs, positions} = font.layout(text);
  return glyphs.map((glyph,i)=>{
    const {xAdvance,xOffset,yOffset} = positions[i];
    const path = '<path d="'+glyph.path.toSVG()+'" transform="translate('+
      (x+xOffset*scale)+' '+(y-yOffset*scale)+') scale('+scale+' '+(-scale)+')"/>';
    x += xAdvance*scale + space;
    return path;
  }).join('');
}
(async()=>{
  const title = '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><g fill="#141710">'+
    set(dm,'Software engineer',62,89,34,-1.2)+
    set(serif,'Rad AlZubi',50,343,151,-4.2)+
    '<circle cx="99" cy="537" r="39"/><path fill="#d1f879" d="M91 521L117 537 91 553Z"/>'+
    set(dm,'Nine project films',160,549,34,-1.2)+'</g></svg>';
  const image=await sharp('docs/prints/tallam.webp').resize(630,630).extract({left:0,top:0,width:557,height:630}).png().toBuffer();
  const png=await sharp({create:{width:1200,height:630,channels:3,background:'#d1f879'}})
    .composite([{input:image,left:643,top:0,blend:'multiply'},{input:Buffer.from(title)}])
    .png().toBuffer();
  process.stdout.write(png);
})();
