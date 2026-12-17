import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
assert.equal(git('branch','--show-current'),'main')
assert.equal(git('status','--porcelain'),'','Commit source before release')
const source=git('rev-parse','HEAD')
const ref='refs/heads/production'
const parent=git('for-each-ref','--format=%(objectname)',ref)||git('for-each-ref','--format=%(objectname)','refs/remotes/origin/production')
const expected=Object.keys(JSON.parse(fs.readFileSync('reports/production-check.json')).hashes).concat('.htaccess',fs.readFileSync('reports/contact-script.txt','utf8')).sort()
const files=fs.readdirSync('public',{recursive:true}).filter(f=>fs.lstatSync('public/'+f).isFile()).map(f=>f.replaceAll('\\','/')).sort()
assert.deepEqual(files,expected)
assert(files.every(f=>!f.endsWith('.php')&&!f.startsWith('.git')))
process.env.GIT_INDEX_FILE=git('rev-parse','--absolute-git-dir')+'/release-'+process.pid
try{
 git('read-tree','--empty')
 git('add','-f','--','public')
 const tree=git('write-tree','--prefix=public/')
 assert.equal(git('ls-tree','-r','--name-only',tree).split('\n').length,files.length)
 const next=git('commit-tree',tree,...(parent?['-p',parent]:[]),'-m','Publish keylawyer.com from '+source)
 git('update-ref',ref,next,git('for-each-ref','--format=%(objectname)',ref)||'0'.repeat(40))
 console.log({source,production:next})
}finally{fs.rmSync(process.env.GIT_INDEX_FILE,{force:true})}
