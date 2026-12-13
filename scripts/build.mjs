import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,cpSync} from 'node:fs'
import {join} from 'node:path'
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit'})
mkdirSync('dist',{recursive:true})
run('node',['--test','tests/pet.test.cjs'])
if(process.platform==='darwin'){
  run('bash',['scripts/mac.sh'])
  if(existsSync('.build/dotnet/dotnet')||process.argv.includes('--windows'))run('bash',['scripts/windows.sh'])
}else if(process.platform==='win32'){
  run('node',['scripts/art.mjs'])
  run('node',['scripts/positions.mjs'])
  run('dotnet',['publish','native/windows/Little.csproj','-c','Release','-r','win-x64','--self-contained','-o','dist/Aeres Little Windows'])
  const packages=process.env.NUGET_PACKAGES||join(process.env.USERPROFILE,'.nuget','packages')
  cpSync('LICENSE',join('dist','Aeres Little Windows','LICENSE.txt'))
  for(const file of ['LICENSE.txt','NOTICE.txt']){
    cpSync(join(packages,'microsoft.web.webview2','1.0.4370.26',file),join('dist','Aeres Little Windows','WebView2-'+file))
  }
  run('powershell.exe',['-NoProfile','-Command',"Compress-Archive -Path 'dist/Aeres Little Windows' -DestinationPath 'dist/Aeres-Little-Windows.zip' -Force"])
}else{
  run('node',['scripts/art.mjs'])
  run('node',['scripts/positions.mjs'])
  console.log('Use npm start para a prévia local. Os pacotes nativos são para macOS e Windows.')
}
