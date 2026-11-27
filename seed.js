import { readFile } from 'node:fs/promises';
import { client, adoptions } from './db.js';

try {
  const records = JSON.parse(await readFile(new URL('./data/adoptions.json', import.meta.url), 'utf8'));
  const operations = [];
  for (const record of records) {
    for (const item of record.adoptions) {
      const [month, day, year] = item.date.split('/').map(Number);
      const AdoptionID = operations.length + 1;
      const document = {
        AdoptionID,
        UniversityID: record.university.id,
        UniversityName: record.university.name,
        AdoptionDate: new Date(Date.UTC(year, month - 1, day)),
        SourceRecordID: record.id,
        SourceItemID: item.id,
        Quantity: item.quantity,
        Book: item.book
      };
      operations.push({ replaceOne: { filter: { AdoptionID }, replacement: document, upsert: true } });
    }
  }
  await adoptions.createIndex({ AdoptionID: 1 }, { unique: true });
  await adoptions.bulkWrite(operations);
  await adoptions.createIndex({ AdoptionDate: 1, AdoptionID: 1 });
  await adoptions.createIndex({ UniversityID: 1, AdoptionDate: 1, AdoptionID: 1 });
  console.log('Imported ' + operations.length + ' textbook adoptions.');
} finally {
  await client.close();
}
