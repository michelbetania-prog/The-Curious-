import {DatabaseSync} from 'node:sqlite'
const db=new DatabaseSync(process.env.DB_PATH||'curious.db',{readOnly:true})
console.table(db.prepare('SELECT id,name,email FROM users WHERE email IS NOT NULL').all())
