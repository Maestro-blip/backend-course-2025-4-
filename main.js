const http = require('http');
const fs = require('fs');
const url = require('url');
const { program } = require('commander');
const { XMLBuilder } = require('fast-xml-parser');


program
  .name('house-price-analyzer')
  .description('Аналіз цін на нерухомість (варіант 3)') 
  .version('1.0.0')
  .option('-i, --input <path>', 'шлях до JSON файлу з даними') 
  .option('-h, --host <address>', 'адреса сервера', 'localhost') 
  .option('-p, --port <port>', 'порт сервера', '8000'); 

program.parse();
const options = program.opts();

if (!options.input) {
  console.error('❌ Вкажіть шлях до файлу: --input <path>'); 
  process.exit(1);
}

if (!fs.existsSync(options.input)) {
  console.error(`❌ Помилка: Cannot find input file`); // 
  process.exit(1);
}

const HOST = options.host;
const PORT = Number(options.port);


async function loadHouses(filepath) {
 
  const raw = await fs.promises.readFile(filepath, 'utf8');
  const trimmed = raw.trim();


  if (trimmed.startsWith('[')) {
    return JSON.parse(trimmed);
  }

  
  const lines = trimmed.split('\n').map(l => l.trim()).filter(Boolean);
  const arr = [];
  for (const line of lines) {
    arr.push(JSON.parse(line));
  }
  return arr;
}


const requestListener = async (req, res) => {
  try {
   
    const houses = await loadHouses(options.input);

  
    const query = url.parse(req.url, true).query;
    let filtered = houses;

   
    if (query.furnished === 'true') {
      filtered = filtered.filter(
        h => String(h.furnishingstatus || '').toLowerCase() === 'furnished'
      );
    }


    if (query.max_price) {
      const max = Number(query.max_price);
      if (!Number.isNaN(max)) {
        filtered = filtered.filter(h => Number(h.price) < max);
      }
    }

    
    const mappedHouses = filtered.map(h => ({
      price: h.price,
      area: h.area,
      furnishingstatus: h.furnishingstatus
    }));

   
    const xmlData = { houses: { house: mappedHouses } };
    const builder = new XMLBuilder({
      format: true,
      indentBy: '  ',
    });
    
   
    const xmlContent = builder.build(xmlData);


  
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
    res.end(xmlContent);
  } catch (err) {
    console.error('❌ Error:', err.message);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('server error');
  }
};


http.createServer(requestListener).listen(PORT, HOST, () => { 
  console.log(` Server is running on http://${HOST}:${PORT}`);
  console.log(` Serving data from: ${options.input}`);
});