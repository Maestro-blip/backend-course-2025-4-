const http = require('http');
const fs = require('fs');
const url = require('url');
const { program } = require('commander');
const { XMLBuilder } = require('fast-xml-parser');


program
  .option('-i, --input <path>', 'шлях до JSON файлу з даними') 
  .option('-h, --host <address>', 'адреса сервера', 'localhost') 
  .option('-p, --port <port>', 'порт сервера', '8000'); 

program.parse();
const options = program.opts();

if (!options.input) {
  console.error(' Вкажіть шлях до файлу:'); 
  process.exit(1);
}

if (!fs.existsSync(options.input)) {
  console.error(` Cannot find input file`); 
  process.exit(1);
}

const HOST = options.host;
const PORT = options.port;


async function loadHouses(filepath) {
 
  const raw = await fs.promises.readFile(filepath, 'utf-8');
  const trimmed = raw.trim();


   if (trimmed.startsWith('[')) {
    return JSON.parse(trimmed);
    }else{
      console.log("Не буду обробляти NDJSON")
      process.exit(1);
    }
}

const server = http.createServer();

server.listen(PORT, HOST, () => { 
  console.log(`Server is running on http://${HOST}:${PORT}`);
  console.log(`Serving data from: ${options.input}`);
});




server.on('request', async (req, res) => {
  try {
   
    const houses = await loadHouses(options.input);
    const myurl = new URL(req.url,`http://${HOST}${PORT}`)
    const myparams = myurl.searchParams
    console.log("myparams",myparams.get('furnished'))
  
    let filtered = houses;

   
    if (myparams.get('furnished') == 'true') 
      {
      filtered = filtered.filter( 
        ( filter_furnished ) => String(filter_furnished.furnishingstatus || '').toLowerCase() === 'furnished'
      );
    }


    if (myparams.get('max_price')) 
      {
      const max = Number(myparams.get('max_price'));
      if (!Number.isNaN(max)) {
        filtered = filtered.filter( (filter_price) => Number(filter_price.price) < max);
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
    
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('server error');
  }
});


