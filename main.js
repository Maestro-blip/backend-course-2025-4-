const { program } = require('commander');
const  http  = require('http');
const fs = require('fs')


program
.name('house-price-analyzer')
.description('Аналіз цін на нерухомість')
.version('1.0.0');      

program
.option('-i, --input [path]', 'шлях до вхідного JSON файлу')
.option('-h, --host [address]', 'адреса сервера')
.option('-p, --port [port]', 'порт сервера')


program.parse();

const options = program.opts();

console.log('Options:', options);

if (options.input === true) {
    options.input = false;
}

if (options.host === true) {
    options.host = false;
}

if (options.port === true) {
    options.port = false;
}




if (!options.input)
    {
        console.error('Please, specify input file');
        process.exit(1);
    }

if (!options.host)
    {
        console.error('Please, input host');
        process.exit(1);
    }

if (!options.port)
    {
        console.error('Please, input port');
        process.exit(1);
    }
    
    const requestListener = function (req,res)
    {
    res.writeHead(200);
    res.end("My first server!");
    };
    
    const server = http.createServer(requestListener);
    
    server.listen(options.port,options.host, () =>{console.log(`Server is running on http://${options.host}:${options.port}`);});
    
