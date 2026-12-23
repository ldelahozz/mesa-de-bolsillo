// Une base.html y los .js en un solo index.html: con mala señal, un archivo llega o no llega, pero no a medias.
// Después de cambiar cualquier archivo: node armar.js
const fs = require('fs'), lee = f => fs.readFileSync(__dirname + '/' + f, 'utf8').replace(/\r\n/g, '\n');
const arma = () => lee('base.html').replace(/<script src="([a-z]+\.js)"><\/script>/g, (_, f) => { const s = lee(f); if (/<\/script|<!--/i.test(s)) throw Error(f + ' no se puede unir'); return '<script>\n' + s + '</script>'; });
if (require.main === module) fs.writeFileSync(__dirname + '/index.html', arma()); else module.exports = { arma, lee };
