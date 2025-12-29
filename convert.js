const fs = require('fs');

// Tenta ler como UTF-8 primeiro
let csv;
try {
    csv = fs.readFileSync('REQUISIÇÃO NOVO TEMPO II COMPRA CNS GERAL.CSV', 'utf8');
    // Remove BOM se existir
    if (csv.charCodeAt(0) === 0xFEFF) {
        csv = csv.slice(1);
    }
} catch (e) {
    // Fallback para latin1
    csv = fs.readFileSync('REQUISIÇÃO NOVO TEMPO II COMPRA CNS GERAL.CSV', 'latin1');
}

const lines = csv.split(/\r?\n/).slice(2);
const prods = [];
const seen = {};

lines.forEach(l => {
    const p = l.split(';');
    if (p[1] && p[2]) {
        const c = p[1].trim();
        let d = p[2].trim().replace(/"/g, '').replace(/\s+/g, ' ');
        const u = p[3] ? p[3].trim() : 'UN';
        if (c && d && !seen[c]) {
            seen[c] = 1;
            prods.push({ c, d, u });
        }
    }
});

const out = 'const PRODUTOS = [\n' + prods.map(p =>
    '  {codigo:"' + p.c + '", descricao:"' + p.d + '", unidade:"' + p.u + '"}'
).join(',\n') + '\n];';

fs.writeFileSync('produtos.js', out, 'utf8');
console.log('Total produtos:', prods.length);
