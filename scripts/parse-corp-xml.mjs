import { XMLParser } from 'fast-xml-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const XML_PATH = 'c:\\Users\\tgv08\\Downloads\\corp.xml';
const OUT_PATH = path.join(__dirname, '..', 'public', 'corp_data.json');

console.log('Reading corp.xml...');
const xml = fs.readFileSync(XML_PATH, 'utf-8');

console.log('Parsing XML...');
const parser = new XMLParser({ ignoreAttributes: false });
const result = parser.parse(xml);

const raw = result?.result?.list;
const items = Array.isArray(raw) ? raw : [raw];

const data = items
  .filter(Boolean)
  .map((item) => ({
    corp_code: String(item.corp_code).padStart(8, '0'),
    corp_name: item.corp_name || '',
    corp_eng_name: item.corp_eng_name || '',
    stock_code: item.stock_code ? String(item.stock_code).padStart(6, '0') : '',
  }))
  .filter((item) => item.corp_name);

console.log(`Parsed ${data.length} companies.`);

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(data), 'utf-8');
console.log(`Written to ${OUT_PATH}`);
