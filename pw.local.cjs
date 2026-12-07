const base=require('./playwright.config.cjs');
const exe={launchOptions:{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}};
module.exports={...base,projects:base.projects.map(p=>({...p,use:{...p.use,channel:undefined,...exe}}))};
