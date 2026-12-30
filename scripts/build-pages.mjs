import { spawnSync, execFileSync } from 'node:child_process';
import { cpSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const SITE_PATH = '/AI-Web-Lab/';
const staticApp = 'business-toolbox';
const viteApps = ['hwaro-samjung', 'Frontier', 'EnglishTown', 'My-Universe-Picture','Inner-Universe'];
const sections = ['web-apps','research','experiments','prototypes','archive','about','settings'];
const formerDestination = /\/\/(?:munwonwe\.github\.io\/|(?:github\.com|codeload\.github\.com|raw\.githubusercontent\.com)\/munwonwe\/|api\.github\.com\/repos\/munwonwe\/)(?:business-toolbox|hwaro-samjung|Frontier|EnglishTown|My-Universe-Picture)(?=$|[/?#.'"\s])/i;
const webExtensions = new Set(['.html','.css','.js','.mjs','.json','.svg','.webmanifest']);

function npmBuild(name, site) {
  const base = SITE_PATH + name + '/';
  const options = ['run','build','--','--outDir',join(site,name)];
  const env = {...process.env};
  if (name === 'hwaro-samjung') env.HWARO_SITE_BASE = base;
  else options.push('--base',base);
  const cwd = join(ROOT,'web-apps',name);
  const npmCli = join(dirname(process.execPath),'node_modules','npm','bin','npm-cli.js');
  const windows = process.platform === 'win32';
  if (windows && !existsSync(npmCli)) throw new Error('Node.js and npm must be installed together.');
  const result = spawnSync(windows ? process.execPath : 'npm', windows ? [npmCli,...options] : options,{cwd,env,stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Build failed: '+name);
}
function* files(folder) {
  for(const entry of readdirSync(folder,{withFileTypes:true})) {
    const path=join(folder,entry.name);
    if(entry.isDirectory()) yield* files(path);
    else if(entry.isFile()) yield path;
  }
}
export function buildPages(destination) {
  const output=resolve(destination);
  if(existsSync(output)) throw new Error('Choose a new output directory: '+output);
  mkdirSync(dirname(output),{recursive:true});
  const temporary=mkdtempSync(join(dirname(output),'.pages-build-'));
  const site=join(temporary,'site');
  mkdirSync(site);
  for(const filename of ['index.html','style.css','404.html']) copyFileSync(join(ROOT,filename),join(site,filename));
  cpSync(join(ROOT,'portal'),join(site,'portal'),{recursive:true});
  for(const section of sections) {
    mkdirSync(join(site,section));
    copyFileSync(join(ROOT,section,'index.html'),join(site,section,'index.html'));
  }
  const staticSource=join(ROOT,'web-apps',staticApp);
  mkdirSync(join(site,staticApp));
  copyFileSync(join(staticSource,'index.html'),join(site,staticApp,'index.html'));
  cpSync(join(staticSource,'dist'),join(site,staticApp,'dist'),{recursive:true});
  for(const name of viteApps) npmBuild(name,site);
  for(const file of files(site)) {
    const ext=extname(file);
    if(!webExtensions.has(ext)) continue;
    let content=readFileSync(file,'utf8');
    if(ext==='.html'&&!content.includes('rel="icon"')&&content.includes('</head>')) {
      content=content.replace('</head>','<link rel="icon" href="data:,"></head>');
      writeFileSync(file,content);
    }
    if(formerDestination.test(content)) throw new Error('Former project URL in '+relative(site,file));
  }
  const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim();
  writeFileSync(join(site,'version.json'),JSON.stringify({revision})+'\n');
  writeFileSync(join(site,'.nojekyll'),'');
  renameSync(site,output);
  rmdirSync(temporary);
  console.log('Built Pages:',output);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const index=process.argv.indexOf('--output');
  if(index<0||!process.argv[index+1]) throw new Error('Usage: node scripts/build-pages.mjs --output <new-directory>');
  buildPages(process.argv[index+1]);
}
